"use client";
import { useRef, useState, type FormEvent } from "react";
import { FIELDS, validate, validateField, type Errors, type Field, type Values } from "@/lib/validate";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { salesforgeTracking } from "@/lib/salesforge-tracking";
import CountrySelect from "./CountrySelect";

const LABELS: Record<Field, string> = { name: "Name", email: "Email", phone: "Phone", company: "Company", website: "Website (Optional)", message: "Message" };
const EMPTY: Values = { name: "", email: "", phone: "", company: "", website: "", message: "", country: DEFAULT_COUNTRY };

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // An empty field stays quiet until it is left or the form is submitted.
  const errorFor = (f: Field) => serverErrors[f] || (touched[f] || values[f].trim() ? validateField(f, values) : "");

  const set = (f: Field, value: string) => {
    setValues((v) => ({ ...v, [f]: f === "phone" ? value.replace(/\D/g, "") : value }));
    setServerErrors((e) => ({ ...e, [f]: undefined }));
    setStatus("");
    setSent(false);
  };

  const focusFirst = (errors: Errors) => {
    const first = FIELDS.find((f) => errors[f]);
    if (first) form.current?.querySelector<HTMLElement>(`#cf-${first}`)?.focus();
    return Boolean(first);
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    setStatus("");
    if (focusFirst(validate(values))) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, ...salesforgeTracking() }) });
      const data: { ok?: boolean; errors?: Errors; message?: string } = await res.json();
      setServerErrors(data.errors ?? {});
      if (data.errors) focusFirst(data.errors);
      setStatus(data.message ?? "");
      setSent(Boolean(data.ok));
      if (data.ok) {
        setValues(EMPTY);
        setTouched({});
      }
    } catch {
      setStatus("Your message was not sent. Check your connection and try again.");
    }
    setSending(false);
  }

  return (
    <section aria-labelledby="contact-form">
      <h2 id="contact-form">Send A Message</h2>
      <form ref={form} onSubmit={submit} noValidate className="card mx-auto grid w-full max-w-2xl gap-4 p-5 sm:p-8">
        {FIELDS.map((f) => {
          const error = errorFor(f);
          const props = {
            id: `cf-${f}`,
            name: f,
            value: values[f],
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `cf-${f}-error` : undefined,
            onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
            className: `w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base ${error ? "border-red-600" : "border-line"}`,
          };
          return (
            <div key={f}>
              <label htmlFor={props.id} className="mb-1.5 block text-sm font-semibold">{LABELS[f]}</label>
              {f === "message" ? (
                <textarea {...props} rows={5} onChange={(e) => set(f, e.target.value)} />
              ) : f === "phone" ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <CountrySelect value={values.country} onChange={(country) => { setValues((v) => ({ ...v, country })); setServerErrors((e) => ({ ...e, phone: undefined })); }} />
                  <input {...props} type="tel" inputMode="numeric" autoComplete="tel-national" onChange={(e) => set(f, e.target.value)} />
                </div>
              ) : (
                <input {...props} type={f === "email" ? "email" : "text"} autoComplete={f === "company" ? "organization" : f === "website" ? "url" : f} onChange={(e) => set(f, e.target.value)} />
              )}
              {error && <p id={`cf-${f}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>}
            </div>
          );
        })}
        <button type="submit" disabled={sending} className="btn btn-primary justify-center">{sending ? "Sending" : "Send Message"}</button>
        <p role="status" className={`text-sm ${sent ? "font-semibold text-green-700" : "text-red-600"}`}>{status}</p>
      </form>
    </section>
  );
}
