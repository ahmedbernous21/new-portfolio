// dataLayer, Google Consent Mode v2 and GTM/GA4 loading. Same events as ai.ahmedbernous.com:
//   contact_click, booking_started, booking_completed, generate_lead (only after the lead is stored).
// page_view is sent by the GA4 Google tag itself. No personal data is ever pushed.
import { config } from "./config";

type DL = unknown[];
declare global {
  interface Window {
    dataLayer: DL;
    gtag: (...args: unknown[]) => void;
  }
}

let initialised = false;
let tagsLoaded = false;

export function initAnalytics() {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  });
}

function inject(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadTags() {
  if (tagsLoaded) return;
  if (config.gtmId) {
    tagsLoaded = true;
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    inject(`https://www.googletagmanager.com/gtm.js?id=${config.gtmId}`);
  } else if (config.gaMeasurementId) {
    tagsLoaded = true;
    inject(`https://www.googletagmanager.com/gtag/js?id=${config.gaMeasurementId}`);
    window.gtag("js", new Date());
    window.gtag("config", config.gaMeasurementId);
  }
}

export function setConsent(granted: boolean) {
  initAnalytics();
  const v = granted ? "granted" : "denied";
  window.gtag("consent", "update", {
    ad_storage: v,
    analytics_storage: v,
    ad_user_data: v,
    ad_personalization: v,
  });
  if (granted) loadTags();
}

export type EventName = "contact_click" | "booking_started" | "booking_completed" | "generate_lead";

export function track(event: EventName, params: Record<string, string | number | undefined> = {}) {
  initAnalytics();
  window.dataLayer.push({ event, ...params });
  if (!config.gtmId && config.gaMeasurementId) window.gtag("event", event, params);
}
