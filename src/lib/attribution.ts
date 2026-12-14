// Campaign attribution for the contact form. UTMs are kept for the session; Google click IDs
// (gclid / gbraid / wbraid) are only kept and sent when the visitor accepted cookies.
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const CLICK_KEYS = ["gclid", "gbraid", "wbraid"] as const;
const S_UTM = "ab_utm_v1";
const S_CLICK = "ab_click_v1";

const ss = {
  get(k: string) {
    try {
      return JSON.parse(sessionStorage.getItem(k) || "null");
    } catch {
      return null;
    }
  },
  set(k: string, v: unknown) {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* ignore */
    }
  },
};

export function captureAttribution() {
  const params = new URLSearchParams(location.search);
  const fromUrl: Record<string, string> = {};
  UTM_KEYS.forEach((k) => {
    const v = params.get(k);
    if (v) fromUrl[k] = v.slice(0, 200);
  });
  if (Object.keys(fromUrl).length || !ss.get(S_UTM)) {
    ss.set(S_UTM, { ...fromUrl, landingPage: location.href, referrer: document.referrer });
  }
  const clicks: Record<string, string> = {};
  CLICK_KEYS.forEach((k) => {
    const v = params.get(k);
    if (v) clicks[k] = v;
  });
  if (Object.keys(clicks).length) ss.set(S_CLICK, clicks);
}

const strip = (href: string) => {
  try {
    const u = new URL(href);
    CLICK_KEYS.forEach((k) => u.searchParams.delete(k));
    return u.toString();
  } catch {
    return href;
  }
};

export function getAttribution(adConsent: boolean) {
  const stored = ss.get(S_UTM) || {};
  const clicks = adConsent ? ss.get(S_CLICK) || {} : {};
  const landing: string = stored.landingPage || location.href;
  return {
    landingPage: adConsent ? landing : strip(landing),
    referrer: stored.referrer ?? document.referrer,
    ...Object.fromEntries(UTM_KEYS.map((k) => [k, stored[k] || ""])),
    ...clicks,
  };
}

/** Append the visitor's UTMs to a link to the sister site (ai.ahmedbernous.com). */
export function withUtms(href: string) {
  if (typeof window === "undefined") return href;
  const stored = ss.get(S_UTM) || {};
  try {
    const u = new URL(href);
    UTM_KEYS.forEach((k) => {
      if (stored[k] && !u.searchParams.has(k)) u.searchParams.set(k, stored[k]);
    });
    return u.toString();
  } catch {
    return href;
  }
}
