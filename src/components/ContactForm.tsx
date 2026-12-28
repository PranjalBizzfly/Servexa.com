"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FIELDS, MAX, TOPICS, consentError, phoneHint, phoneMax, cleanPhone, tidy, validate, validateField, type Errors, type Field, type Values } from "@/lib/validate";
import { COUNTRIES, DEFAULT_COUNTRY } from "@/lib/countries";
import { SITE } from "@/content/pages";
import { toast, type FormKind } from "@/lib/toast";
import CountrySelect from "./CountrySelect";
import Icon from "./Icon";
import "./signature/signature.css";

const LABELS: Record<Field, string> = {
  name: "Full Name",
  email: "Work Email",
  phone: "Phone Number",
  company: "Company Name",
  website: "Website (Optional)",
  topic: "Topic",
  topicOther: "Your Topic",
  message: "Message",
};
const PLACEHOLDERS: Record<Field, string> = {
  name: "Enter your full name",
  email: "Enter your work email address",
  phone: "Enter your phone number",
  company: "Enter your company name",
  website: "Enter your company website",
  topic: "Select an inquiry topic",
  topicOther: "Please specify your inquiry topic",
  message: "Describe your inquiry here",
};
const AUTOCOMPLETE: Partial<Record<Field, string>> = { name: "name", email: "email", company: "organization", website: "url" };
/** Fields that sit side by side from the sm breakpoint; the rest take the full row. */
const HALF = new Set<Field>(["name", "email", "company", "website", "topic", "topicOther"]);
/** Where the message goes. The site has no server: the visitor's own email app sends it. */
const INBOX = SITE.email || "contact@frubia.com";
const SUBJECT: Partial<Record<FormKind, string>> = { inquiry: "Sales inquiry", support: "Support request", demo: "Demo request", feedback: "Feedback" };
const EMPTY: Values = { name: "", email: "", phone: "", company: "", website: "", topic: "", topicOther: "", message: "", country: DEFAULT_COUNTRY };

/** kind: which success message to show (contact, inquiry or support). */
export default function ContactForm({ kind = "contact" }: { kind?: FormKind }) {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentTouched, setConsentTouched] = useState(false);
  const consentMsg = consentTouched ? consentError(consent) : "";
  const form = useRef<HTMLFormElement>(null);

  // Contact pages, "warm and welcoming": the form opens like a curtain, from the centre outward, as it comes into view.
  useEffect(() => {
    const el = form.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    el.classList.add("cf-armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("cf-open"); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    // Watch the wrapper, not the form: Chrome counts the form's own clip-path, so a closed curtain never intersects.
    io.observe(el.parentElement ?? el);
    return () => io.disconnect();
  }, []);

  const isOther = values.topic === "Other";
  const shown = FIELDS.filter((f) => f !== "topicOther" || isOther);

  // An empty field stays quiet until it is left or the form is submitted.
  const errorFor = (f: Field) => (touched[f] || values[f].trim() ? validateField(f, values) : "");

  const set = (f: Field, value: string) => {
    setValues((v) => ({
      ...v,
      // Digits only, and never more than the chosen country allows (typing, pasting or autofill).
      [f]: f === "phone" ? cleanPhone(value, v.country) : value,
      // Leaving "Other" hides and clears its text field.
      ...(f === "topic" && value !== "Other" ? { topicOther: "" } : {}),
    }));
    if (f === "topic" && value !== "Other") setTouched((t) => ({ ...t, topicOther: false }));
    setStatus("");
    setSent(false);
  };

  const focusFirst = (errors: Errors) => {
    const first = FIELDS.find((f) => errors[f]);
    if (first) form.current?.querySelector<HTMLElement>(`#cf-${first}`)?.focus();
    return Boolean(first);
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    setStatus("");
    setSent(false);
    // Send what the user sees, without stray spaces.
    const clean = { ...values, ...Object.fromEntries(FIELDS.map((f) => [f, tidy(f, values[f])])) } as Values;
    setValues(clean);
    const errors = validate(clean);
    setConsentTouched(true);
    if (focusFirst(errors) || (consentError(consent) && (form.current?.querySelector<HTMLElement>("#cf-consent")?.focus(), true))) {
      setStatus("Please correct the highlighted fields.");
      return;
    }
    // No server: open the visitor's email app with the message ready to send. Nothing is stored by the site.
    const dial = COUNTRIES.find((c) => c.iso === clean.country)?.dial ?? "";
    const topic = clean.topic === "Other" ? clean.topicOther : clean.topic;
    const body = [
      clean.message,
      "",
      "---",
      `Name: ${clean.name}`,
      `Email: ${clean.email}`,
      `Phone: ${dial} ${clean.phone}`.trim(),
      `Company: ${clean.company}`,
      clean.website ? `Website: ${clean.website}` : null,
      `Topic: ${topic}`,
    ].filter((l) => l !== null).join("\n");
    const subject = `${SUBJECT[kind] ?? "Contact"}: ${topic} (${clean.company})`;
    window.location.href = `mailto:${INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    // The site cannot tell whether the email was sent, so it says what happens next rather than claiming success.
    setStatus(`Your email app should now open with your message to ${INBOX}. Press Send there to reach us.`);
    setSent(true);
    toast({ kind: "success", title: "Your message is ready to send.", text: `Finish in your email app, or write to ${INBOX} directly.` });
  }

  const field = (f: Field) => {
    const error = errorFor(f);
    const props = {
      id: `cf-${f}`,
      name: f,
      value: values[f],
      required: f !== "website",
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `cf-${f}-error` : undefined,
      onBlur: () => {
        setTouched((t) => ({ ...t, [f]: true }));
        setValues((v) => (v[f] === tidy(f, v[f]) ? v : { ...v, [f]: tidy(f, v[f]) }));
      },
      className: `cf-input w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base ${error ? "border-red-600" : "border-line"}`,
    };
    return (
      <div key={f} className={`cf-field ${HALF.has(f) ? "" : "sm:col-span-2"}`}>
        <label htmlFor={props.id} className="mb-1.5 block text-sm font-semibold">
          {LABELS[f]}
          {f !== "website" && <span aria-hidden="true" className="ml-0.5 text-red-600">*</span>}
        </label>
        {f === "message" ? (
          <>
            <textarea {...props} rows={5} maxLength={MAX.message} placeholder={PLACEHOLDERS[f]} onChange={(e) => set(f, e.target.value)} />
            <p className="mt-1 text-right text-xs text-muted" aria-live="off">{values.message.length} / {MAX.message}</p>
          </>
        ) : f === "topic" ? (
          <select {...props} className={`${props.className} ${values.topic ? "" : "text-muted"}`} onChange={(e) => set(f, e.target.value)}>
            <option value="" disabled>{PLACEHOLDERS.topic}</option>
            {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        ) : f === "phone" ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <CountrySelect value={values.country} onChange={(country) => setValues((v) => ({ ...v, country }))} />
            <input {...props} type="tel" inputMode="numeric" maxLength={phoneMax(values.country)} autoComplete="tel-national" placeholder={phoneHint(values.country)} onChange={(e) => set(f, e.target.value)} />
          </div>
        ) : (
          <input {...props} type={f === "email" ? "email" : "text"} maxLength={MAX[f]} autoComplete={AUTOCOMPLETE[f] ?? "off"} placeholder={PLACEHOLDERS[f]} onChange={(e) => set(f, e.target.value)} />
        )}
        {error && <p id={`cf-${f}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>}
      </div>
    );
  };

  return (
    <section aria-labelledby="contact-form" className="contact-sec">
      {/* Small screens: heading, form, then the side cards. Large screens: heading and cards left, form right. */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-1 lg:row-start-1">
          <h2 id="contact-form">Send A Message</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted">Tell us about your inquiry. Choose the topic that fits best, or pick Other and describe it in your own words.</p>
        </div>
          <div className="order-last grid gap-4 lg:order-none lg:col-start-1 lg:row-start-2">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-semibold text-navy"><Icon name="phone" className="h-4 w-4" />Prefer to talk?</h3>
              <p className="mt-1 text-sm text-muted">Book a call through Frubia&apos;s scheduling page and choose from the available times.</p>
              <a href={SITE.app.bookCall} className="btn btn-ghost mt-4">Book a Demo <Icon name="arrow" className="h-4 w-4" /></a>
            </div>
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-semibold text-navy"><Icon name="users" className="h-4 w-4" />Already a customer?</h3>
              <p className="mt-1 text-sm text-muted">Sign in to your Frubia workspace, or raise an issue from inside your connected product.</p>
              <a href={SITE.app.login} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent2 underline">Sign in</a>
            </div>
          </div>
        <form ref={form} onSubmit={submit} noValidate className="cf-curtain card grid w-full gap-5 p-5 sm:grid-cols-2 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <p className="text-sm text-muted sm:col-span-2"><span aria-hidden="true" className="text-red-600">*</span> Required field</p>
          {shown.map(field)}
          <div className="sm:col-span-2">
            <label htmlFor="cf-consent" className="cf-consent-label flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-muted">
              <input
                id="cf-consent"
                name="consent"
                type="checkbox"
                required
                checked={consent}
                aria-invalid={Boolean(consentMsg)}
                aria-describedby={consentMsg ? "cf-consent-error" : undefined}
                onChange={(e) => { setConsent(e.target.checked); setConsentTouched(true); setStatus(""); setSent(false); }}
                className="cf-check mt-1"
              />
              <span>
                I agree to the <Link href="/legal/terms-and-conditions" target="_blank" className="cf-legal">Terms &amp; Conditions</Link> and{" "}
                <Link href="/legal/privacy-policy" target="_blank" className="cf-legal">Privacy Policy</Link>, and to {SITE.name} contacting me about this enquiry.
                <span aria-hidden="true" className="ml-0.5 text-red-600">*</span>
              </span>
            </label>
            {consentMsg && <p id="cf-consent-error" className="mt-1.5 text-sm text-red-600">{consentMsg}</p>}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn btn-primary w-full justify-center">Send Message</button>
            <p className="mt-2 text-center text-xs text-muted">Opens your email app with the message ready to send to {INBOX}.</p>
            <p role="status" aria-live="polite" className={`mt-3 text-sm ${sent ? "flex items-center gap-2 font-semibold text-blue-700" : "text-red-600"} ${status ? "" : "sr-only"}`}>
              {/* sent: a checkmark draws itself next to the confirmation */}
              {sent && <svg className="cf-done" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" pathLength={1} /><path d="m7 12.5 3.2 3.2L17 9" pathLength={1} /></svg>}
              {status}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
