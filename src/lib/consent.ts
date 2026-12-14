// Consent choice, stored as a cookie on .ahmedbernous.com so it is shared with
// ai.ahmedbernous.com (same cookie name and values as that site).
const KEY = "ab_consent_v1";
const ROOT = "ahmedbernous.com";
export type Choice = "granted" | "denied";

const valid = (v: string | null | undefined): Choice | null =>
  v === "granted" || v === "denied" ? v : null;

export function readConsent(): Choice | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([^;]*)`));
  if (m) return valid(m[1]);
  try {
    return valid(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeConsent(v: Choice) {
  const host = location.hostname;
  const domain = host === ROOT || host.endsWith(`.${ROOT}`) ? `; Domain=${ROOT}` : "";
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${KEY}=${v}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${domain}${secure}`;
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* private mode */
  }
}
