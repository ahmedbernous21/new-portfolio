// Shared lead-handling logic. Copied from ahmedbernous21/services (server/lead-core.js) so
// both sites validate and store leads identically. Keep the two copies in sync.
// Plain ESM JavaScript so it runs unchanged on Vercel, in Node tests and in Vite.

import { randomUUID, createHash } from 'node:crypto';

export const BUDGETS = ['under_500', '500_1000', '1000_3000', '3000_5000', '5000_plus', 'not_sure'];
export const START_DATES = ['immediately', 'within_2_weeks', 'within_a_month', 'just_exploring'];
// Which site the lead came from. Unknown values fall back to 'ai' (this landing page).
export const SOURCES = ['ai', 'portfolio'];

const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_MS = 2500; // humans don't complete the form faster than this
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** @typedef {{ status: number, body: Record<string, unknown> }} Result */

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Normalise "myapp.lovable.app" → "https://myapp.lovable.app". Returns '' if not a valid http(s) URL. */
export function normaliseUrl(raw) {
  const v = str(raw, 500);
  if (!v) return '';
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * Validate and normalise a raw submission.
 * @returns {{ ok: true, lead: Record<string,string> } | { ok: false, errors: Record<string,string> }}
 */
export function validateLead(input, now = Date.now()) {
  const errors = {};
  const name = str(input?.name, 120);
  const email = str(input?.email, 254).toLowerCase();
  const message = str(input?.message, 5000);
  const appUrl = normaliseUrl(input?.appUrl);
  const budget = str(input?.budget, 40);
  const startDate = str(input?.startDate, 40);
  const source = SOURCES.includes(input?.source) ? input.source : 'ai';

  if (name.length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
  if (message.length < 10) errors.message = 'Please tell me a little more (at least 10 characters).';
  if (appUrl === null) errors.appUrl = 'Please enter a valid URL, or leave this empty.';
  if (budget && !BUDGETS.includes(budget)) errors.budget = 'Please choose a budget from the list.';
  if (startDate && !START_DATES.includes(startDate)) errors.startDate = 'Please choose a start date from the list.';

  if (Object.keys(errors).length) return { ok: false, errors };

  const a = input?.attribution ?? {};
  return {
    ok: true,
    lead: {
      leadId: randomUUID(),
      submittedAt: new Date(now).toISOString(),
      name,
      email,
      message,
      appUrl: appUrl || '',
      budget,
      startDate,
      landingPage: str(a.landingPage, 1000),
      referrer: str(a.referrer, 1000),
      utmSource: str(a.utm_source, 200),
      utmMedium: str(a.utm_medium, 200),
      utmCampaign: str(a.utm_campaign, 200),
      utmTerm: str(a.utm_term, 200),
      utmContent: str(a.utm_content, 200),
      // Click IDs are only sent by the browser when ad consent allows it.
      gclid: str(a.gclid, 300),
      gbraid: str(a.gbraid, 300),
      wbraid: str(a.wbraid, 300),
      source,
    },
  };
}

/** Simple sliding-window limiter. In-memory, so per server instance — the Apps Script side enforces a second, shared limit. */
export function createRateLimiter({ max, windowMs } = RATE_LIMIT) {
  const hits = new Map();
  return (key, now = Date.now()) => {
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear(); // bound memory
    return true;
  };
}

export const hashIp = (ip) => createHash('sha256').update(`lead-salt:${ip || 'unknown'}`).digest('hex').slice(0, 32);

/**
 * Store a lead. Production: POST to the Google Apps Script web app (LEADS_WEBHOOK_URL).
 * Storage counts as confirmed only when the webhook answers { ok: true }.
 */
export async function forwardToWebhook(lead, ipHash, env, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetchImpl(env.LEADS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Apps Script reads e.postData.contents
      body: JSON.stringify({ secret: env.LEADS_WEBHOOK_SECRET, ipHash, lead }),
      redirect: 'follow',
      signal: controller.signal,
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch { /* non-JSON = failure */ }
    if (res.ok && data.ok === true) return { ok: true };
    return { ok: false, reason: data.error || `webhook_status_${res.status}` };
  } catch (err) {
    return { ok: false, reason: err?.name === 'AbortError' ? 'webhook_timeout' : 'webhook_unreachable' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Core request handler, framework-agnostic.
 * @param {{ rawBody: string, ip: string, origin: string|null, env: Record<string,string|undefined>,
 *           limiter: (key:string)=>boolean, store?: (lead:object, ipHash:string)=>Promise<{ok:boolean,reason?:string}>,
 *           now?: number }} ctx
 * @returns {Promise<Result>}
 */
export async function handleLead({ rawBody, ip, origin, env, limiter, store, now = Date.now() }) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (allowed.length && origin && !allowed.includes(origin)) {
    return { status: 403, body: { ok: false, error: 'forbidden_origin' } };
  }
  if (Buffer.byteLength(rawBody || '', 'utf8') > MAX_BODY_BYTES) {
    return { status: 413, body: { ok: false, error: 'payload_too_large' } };
  }

  let input;
  try { input = JSON.parse(rawBody || '{}'); } catch {
    return { status: 400, body: { ok: false, error: 'invalid_json' } };
  }

  // Honeypot: real visitors never see this field. Answer like a success but store nothing
  // and return no leadId, so the browser never records a conversion for it.
  if (str(input.website, 200)) return { status: 200, body: { ok: true, leadId: null } };

  const startedAt = Number(input.startedAt);
  if (!Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS) {
    return { status: 422, body: { ok: false, error: 'too_fast', message: 'That was quick! Please wait a moment and send again.' } };
  }

  const ipHash = hashIp(ip);
  if (!limiter(ipHash)) {
    return { status: 429, body: { ok: false, error: 'rate_limited', message: 'Too many submissions. Please try again in a few minutes, or contact me by email.' } };
  }

  const result = validateLead(input, now);
  if (!result.ok) return { status: 422, body: { ok: false, error: 'validation', fields: result.errors } };

  const saver = store || (env.LEADS_WEBHOOK_URL && env.LEADS_WEBHOOK_SECRET
    ? (lead, h) => forwardToWebhook(lead, h, env)
    : null);
  if (!saver) {
    console.error('[lead] LEADS_WEBHOOK_URL / LEADS_WEBHOOK_SECRET not configured — lead NOT stored');
    return { status: 503, body: { ok: false, error: 'not_configured' } };
  }

  const saved = await saver(result.lead, ipHash);
  if (!saved.ok) {
    console.error('[lead] storage failed:', saved.reason);
    const status = saved.reason === 'rate_limited' ? 429 : 502;
    return { status, body: { ok: false, error: 'storage_failed' } };
  }

  return {
    status: 200,
    body: { ok: true, leadId: result.lead.leadId, budget: result.lead.budget, startDate: result.lead.startDate },
  };
}
