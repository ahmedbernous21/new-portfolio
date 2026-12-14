// Cal.com overlay, loaded on the first "Book a call" click (no third-party script on page load).
// booking_completed fires only on Cal.com's confirmed-booking event.
import { config } from "./config";
import { track } from "./analytics";

type CalFn = ((...args: unknown[]) => void) & { ns: Record<string, (...args: unknown[]) => void> };
declare global {
  interface Window {
    Cal?: CalFn;
  }
}

const NS = "intro-call";
const ORIGIN = "https://app.cal.com";
let loaded = false;

function loadCal() {
  if (loaded) return;
  loaded = true;
  /* eslint-disable */
  // Cal.com's official loader snippet.
  (function (C: any, A: string, L: string) {
    const p = (a: any, ar: any) => a.q.push(ar);
    const d = C.document;
    C.Cal =
      C.Cal ||
      function () {
        const cal = C.Cal;
        const ar = arguments;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          d.head.appendChild(d.createElement("script")).src = A;
          cal.loaded = true;
        }
        if (ar[0] === L) {
          const api: any = function () {
            p(api, arguments);
          };
          const namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === "string") {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ["initNamespace", namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
  })(window, `${ORIGIN}/embed/embed.js`, "init");
  /* eslint-enable */
  const Cal = window.Cal!;
  Cal("init", NS, { origin: ORIGIN });
  const api = Cal.ns[NS];
  api("ui", { layout: "month_view", hideEventTypeDetails: false });
  api("on", {
    action: "bookingSuccessfulV2",
    callback: () => track("booking_completed", { booking_tool: "cal_com", form_id: "intro_call" }),
  });
}

/** Click handler for booking links. Modifier-clicks fall through to the cal.com page in a new tab. */
export function openBooking(e: { preventDefault(): void; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }, location: string) {
  track("booking_started", { cta_location: location, booking_tool: "cal_com" });
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  loadCal();
  window.Cal!.ns[NS]("modal", { calLink: config.calLink, config: { layout: "month_view" } });
}
