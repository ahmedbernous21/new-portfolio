// Public configuration, inlined at build time from NEXT_PUBLIC_* env vars.
// Malformed values are ignored so the site keeps working without tracking or booking.
const clean = (v: string | undefined) => (v ?? "").trim();

const gtm = clean(process.env.NEXT_PUBLIC_GTM_ID).toUpperCase();
const ga = clean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID).toUpperCase();
const cal = clean(process.env.NEXT_PUBLIC_CAL_LINK)
  .replace(/^https?:\/\/(app\.)?cal\.com\//i, "")
  .replace(/^\/+|\/+$/g, "");

export const config = {
  gtmId: /^GTM-[A-Z0-9]{4,}$/.test(gtm) ? gtm : "",
  gaMeasurementId: /^G-[A-Z0-9]{4,}$/.test(ga) ? ga : "",
  consentRequired: clean(process.env.NEXT_PUBLIC_CONSENT_REQUIRED).toLowerCase() !== "false",
  calLink: /^[\w.-]+(\/[\w.-]+)?$/.test(cal) ? cal : "",
};

export const trackingConfigured = Boolean(config.gtmId || config.gaMeasurementId);
export const bookingUrl = () => `https://cal.com/${config.calLink}`;
