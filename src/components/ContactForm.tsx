"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { config } from "@/lib/config";
import { readConsent } from "@/lib/consent";
import { site } from "@/data/content";

type Field = "name" | "email" | "message" | "appUrl";
type Errors = Partial<Record<Field, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Record<string, string>): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.message.trim().length < 10) e.message = "Please tell me a little more (at least 10 characters).";
  const url = v.appUrl.trim();
  if (url) {
    try {
      const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
      if (!u.hostname.includes(".")) e.appUrl = "Please enter a valid URL, or leave this empty.";
    } catch {
      e.appUrl = "Please enter a valid URL, or leave this empty.";
    }
  }
  return e;
}

const label = "mb-1.5 block text-sm font-medium text-fg";
const errorCls = "mt-1.5 text-sm text-[#b42318]";

export function ContactForm() {
  // Time the form became usable; the server rejects submissions faster than a human could type.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "done">("idle");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState<{ name: string; email: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const values = Object.fromEntries(
      ["name", "email", "message", "appUrl", "budget", "startDate", "website"].map((k) => [k, String(fd.get(k) ?? "")]),
    );
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("sending");
    setMessage("");
    const adConsent = !config.consentRequired || readConsent() === "granted";
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, startedAt: startedAt.current, attribution: getAttribution(adConsent) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok === true) {
        if (data.leadId) {
          // Fired only once the lead is confirmed stored. No personal data.
          track("generate_lead", {
            lead_id: data.leadId,
            transaction_id: data.leadId,
            budget_range: data.budget || "not_given",
            start_date: data.startDate || "not_given",
            form_id: "portfolio_contact",
          });
        }
        setDone({ name: values.name.trim().split(/\s+/)[0], email: values.email.trim() });
        setStatus("done");
        return;
      }
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        setStatus("idle");
        return;
      }
      setMessage(data.message || "Sorry — your message couldn't be sent.");
      setStatus("error");
    } catch {
      setMessage("Sorry — there was a network problem and your message wasn't sent.");
      setStatus("error");
    }
  }

  if (status === "done" && done) {
    return (
      <div className="border border-line bg-bg-elevated p-6 md:p-8" role="status">
        <h3 className="text-xl font-semibold tracking-tight text-fg">Thanks, {done.name} — your message is with me.</h3>
        <p className="mt-3 text-fg-muted">
          I read every message myself and will reply to <strong className="text-fg">{done.email}</strong>. If you
          don&apos;t see my reply, check your spam folder or email{" "}
          <a className="link-accent" href={`mailto:${site.email}`} data-cta="form_success">
            {site.email}
          </a>
          .
        </p>
      </div>
    );
  }

  const fieldProps = (name: Field) => ({
    id: `c-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `c-${name}-err` : undefined,
    onInput: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });
  const err = (name: Field) =>
    errors[name] ? (
      <p id={`c-${name}-err`} className={errorCls}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="border border-line bg-bg-elevated p-6 md:p-8">
      <h3 className="text-xl font-semibold tracking-tight text-fg">Send project details</h3>
      <p className="mt-1 mb-6 text-sm text-fg-faint">
        Takes about a minute. Fields marked <span aria-hidden>*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className={label}>
            Name <span className="text-[#b42318]" aria-hidden>*</span>
          </label>
          <input {...fieldProps("name")} type="text" autoComplete="name" required maxLength={120} className="field" />
          {err("name")}
        </div>
        <div>
          <label htmlFor="c-email" className={label}>
            Email <span className="text-[#b42318]" aria-hidden>*</span>
          </label>
          <input {...fieldProps("email")} type="email" inputMode="email" autoComplete="email" required maxLength={254} className="field" />
          {err("email")}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="c-message" className={label}>
          What would you like to build or fix? <span className="text-[#b42318]" aria-hidden>*</span>
        </label>
        <textarea {...fieldProps("message")} rows={5} required maxLength={5000} className="field min-h-[120px] resize-y" />
        {err("message")}
      </div>

      <div className="mt-4">
        <label htmlFor="c-appUrl" className={label}>
          Existing application URL <span className="font-normal text-fg-faint">(optional)</span>
        </label>
        <input {...fieldProps("appUrl")} type="text" inputMode="url" autoComplete="url" maxLength={500} placeholder="yourapp.com or a GitHub link" className="field" />
        {err("appUrl")}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-budget" className={label}>
            Estimated budget <span className="font-normal text-fg-faint">(optional)</span>
          </label>
          <select id="c-budget" name="budget" className="field" defaultValue="">
            <option value="">Select…</option>
            <option value="under_500">Under $500</option>
            <option value="500_1000">$500–$1,000</option>
            <option value="1000_3000">$1,000–$3,000</option>
            <option value="3000_5000">$3,000–$5,000</option>
            <option value="5000_plus">$5,000+</option>
            <option value="not_sure">Not sure yet</option>
          </select>
        </div>
        <div>
          <label htmlFor="c-startDate" className={label}>
            Expected start date <span className="font-normal text-fg-faint">(optional)</span>
          </label>
          <select id="c-startDate" name="startDate" className="field" defaultValue="">
            <option value="">Select…</option>
            <option value="immediately">Immediately</option>
            <option value="within_2_weeks">Within 2 weeks</option>
            <option value="within_a_month">Within a month</option>
            <option value="just_exploring">Just exploring</option>
          </select>
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it */}
      <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" ? (
        <p role="alert" className="mt-5 border border-[#fecdca] bg-[#fef3f2] px-4 py-3 text-sm text-[#7a271a]">
          {message} You can also email me at{" "}
          <a className="font-medium underline" href={`mailto:${site.email}`} data-cta="form_error">
            {site.email}
          </a>
          .
        </p>
      ) : null}

      <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"} className="btn btn-accent mt-6 w-full justify-center !py-3 !text-[0.95rem] disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Send project details"}
      </button>
      <p className="mt-3 text-center text-xs text-fg-faint">
        Your details are used only to reply to you. No account, no newsletter.
      </p>
    </form>
  );
}
