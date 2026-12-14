// POST /api/lead — validates, spam-checks, rate-limits and stores a portfolio inquiry in the
// shared Google Sheet (same Apps Script as ai.ahmedbernous.com). Server-only env vars:
// LEADS_WEBHOOK_URL, LEADS_WEBHOOK_SECRET, ALLOWED_ORIGINS (optional).
import { handleLead, createRateLimiter } from "@/lib/lead-core.js";

const limiter = createRateLimiter();

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const ip =
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "";
  let rawBody = await request.text();
  // Every lead from this site is tagged as coming from the portfolio.
  try {
    rawBody = JSON.stringify({ ...JSON.parse(rawBody), source: "portfolio" });
  } catch {
    /* invalid JSON is rejected by handleLead */
  }
  const { status, body } = await handleLead({
    rawBody,
    ip,
    origin: request.headers.get("origin"),
    env: process.env,
    limiter,
  });
  return json(status, body);
}
