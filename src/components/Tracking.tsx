"use client";

import { useEffect, useState } from "react";
import { config, trackingConfigured } from "@/lib/config";
import { initAnalytics, setConsent, track } from "@/lib/analytics";
import { captureAttribution, withUtms } from "@/lib/attribution";
import { readConsent, writeConsent, type Choice } from "@/lib/consent";

/** Consent banner + tag loading + attribution capture + email click tracking. */
export function Tracking() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    initAnalytics();
    captureAttribution();
    // Links to ai.ahmedbernous.com carry the visitor's campaign UTMs.
    document.querySelectorAll<HTMLAnchorElement>("a[data-xsite]").forEach((a) => (a.href = withUtms(a.href)));

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='mailto:']") as HTMLAnchorElement | null;
      if (a) track("contact_click", { contact_method: "email", cta_location: a.dataset.cta || "unknown" });
    };
    document.addEventListener("click", onClick);

    const openSettings = () => setShowBanner(true);
    window.addEventListener("ab:cookie-settings", openSettings);

    if (trackingConfigured) {
      if (!config.consentRequired) setConsent(true);
      else {
        const choice = readConsent();
        if (choice === "granted") setConsent(true);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a cookie only possible on the client
        if (!choice) setShowBanner(true);
      }
    }
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("ab:cookie-settings", openSettings);
    };
  }, []);

  if (!trackingConfigured || !config.consentRequired || !showBanner) return null;

  const decide = (choice: Choice) => {
    const previous = readConsent();
    writeConsent(choice);
    setShowBanner(false);
    if (choice === "granted") setConsent(true);
    else {
      setConsent(false);
      if (previous === "granted") location.reload();
    }
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[60] max-w-md border border-line-strong bg-bg-elevated p-4 text-sm shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)] sm:left-4 sm:right-auto"
    >
      <p className="text-fg-muted">
        I use cookies for analytics and to measure my ads. Nothing loads unless you accept.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className="btn btn-line !py-1.5" onClick={() => decide("denied")}>
          Decline
        </button>
        <button type="button" className="btn btn-solid !py-1.5" onClick={() => decide("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  if (!trackingConfigured || !config.consentRequired) return null;
  return (
    <button
      type="button"
      className="text-fg-faint underline-offset-2 hover:text-fg hover:underline"
      onClick={() => window.dispatchEvent(new Event("ab:cookie-settings"))}
    >
      Cookie settings
    </button>
  );
}
