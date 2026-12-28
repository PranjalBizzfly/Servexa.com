// Shared by the contact form and its API route. Relative import so a plain node script can test it.
import { COUNTRIES } from "./countries.ts";

export const FIELDS = ["name", "email", "phone", "company", "website", "topic", "topicOther", "message"] as const;

/** Inquiry topics for the Topic dropdown. "Other" asks for the topic in a text field. */
export const TOPICS = ["General Inquiry", "Sales Inquiry", "Product Information", "Technical Support", "Partnership", "Billing", "Other"] as const;

/** Longest value each field accepts (also set as maxLength on the inputs). Phone depends on the country. */
export const MAX: Partial<Record<(typeof FIELDS)[number], number>> = { name: 60, email: 254, company: 100, website: 200, topicOther: 100, message: 2000 };
export type Field = (typeof FIELDS)[number];
export type Values = Record<Field, string> & { country: string };
export type Errors = Partial<Record<Field, string>>;

/** Local part and domain made of dot-separated labels; no leading, trailing or double dots; a 2+ letter top-level domain. */
const EMAIL = /^(?!\.)(?!.*\.\.)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

/** Countries whose numbers are always 10 digits (India, US, Canada, ...): exactly 10, no leading 0. */
export const MOBILE_10 = "Mobile number must be exactly 10 digits.";
const isTen = (iso: string) => { const c = COUNTRIES.find((x) => x.iso === iso); return Boolean(c && c.min === 10 && c.max === 10); };
/** Most digits the phone field takes: 10 for 10-digit countries, else the country maximum plus a trunk 0. */
export function phoneMax(country: string): number {
  const c = COUNTRIES.find((x) => x.iso === country);
  return !c ? 16 : isTen(country) ? 10 : Math.min(16, c.max + 1);
}

/** What the phone field keeps from typed or pasted text: digits only, a leading country code dropped
 *  when it makes the number too long (e.g. a pasted "+91 98765 43210"), capped at phoneMax. */
export function cleanPhone(raw: string, country: string): string {
  let digits = raw.replace(/\D/g, "");
  const dial = COUNTRIES.find((x) => x.iso === country)?.dial.replace(/\D/g, "") ?? "";
  if (dial && digits.length > phoneMax(country) && digits.startsWith(dial)) digits = digits.slice(dial.length);
  return digits.slice(0, phoneMax(country));
}

/** Hint for the phone field: how many digits the chosen country expects. */
export function phoneHint(country: string): string {
  const c = COUNTRIES.find((x) => x.iso === country);
  return c ? `${c.min === c.max ? c.min : `${c.min}–${c.max}`}-digit number` : "Enter your phone number";
}

/** Tidies a value when its field is left: no spaces at either end; single spaces inside one-line fields. */
export function tidy(field: Field, value: string): string {
  return field === "message" ? value.trim() : value.replace(/\s+/g, " ").trim();
}

export function validateField(field: Field, values: Values): string {
  const v = String(values[field] ?? "").trim();
  switch (field) {
    case "name":
      if (!v) return "Enter your name.";
      if (!/^[\p{L}\p{M} '.]+$/u.test(v)) return "Use letters, spaces, apostrophes and full stops only.";
      return v.length < 2 || v.length > 60 ? "Name must be 2 to 60 characters." : "";
    case "email":
      if (!v) return "Enter your email address.";
      return v.length > 254 || !EMAIL.test(v) ? "Enter a valid email, like name@example.com." : "";
    case "phone": {
      if (!v) return "Enter your phone number.";
      if (!/^\d+$/.test(v)) return "Use digits only.";
      const c = COUNTRIES.find((x) => x.iso === values.country);
      if (!c) return "Choose a country code.";
      if (/^0+$/.test(v)) return "Enter a valid phone number.";
      if (isTen(c.iso)) {
        if (v.length !== 10) return MOBILE_10;
        return v.startsWith("0") ? "Enter the number without the leading 0." : "";
      }
      // A leading 0 is the domestic trunk prefix: it is dropped before sending (Italy keeps it), so it is not counted.
      const digits = c.iso !== "IT" && v.startsWith("0") ? v.length - 1 : v.length;
      if (/^0+$/.test(v)) return "Enter a valid phone number.";
      if (digits >= c.min && digits <= c.max) return "";
      return `Enter ${c.min === c.max ? c.min : `${c.min} to ${c.max}`} digits for ${c.name}.`;
    }
    case "company":
      if (!v) return "Enter your company name.";
      return v.length < 2 || v.length > 100 ? "Company must be 2 to 100 characters." : "";
    case "website":
      // optional
      return v && (v.length > 200 || !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(v)) ? "Enter a valid web address, like example.com." : "";
    case "topic":
      if (!v) return "Select an inquiry topic.";
      return (TOPICS as readonly string[]).includes(v) ? "" : "Select a topic from the list.";
    case "topicOther":
      // Only asked for when the topic is Other.
      if (String(values.topic ?? "").trim() !== "Other") return "";
      if (!v) return "Please specify your inquiry topic.";
      return v.length < 3 || v.length > 100 ? "Topic must be 3 to 100 characters." : "";
    case "message":
      if (!v) return "Enter your message.";
      return v.length < 10 || v.length > 2000 ? "Message must be 10 to 2000 characters." : "";
  }
}

/** The consent checkbox: required, checked by both the form and the API. */
export const CONSENT_ERROR = "Please agree to the Terms & Conditions and Privacy Policy to send your message.";
export const consentError = (consent: unknown) => (consent === true ? "" : CONSENT_ERROR);

export function validate(values: Values): Errors {
  const errors: Errors = {};
  for (const field of FIELDS) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}
