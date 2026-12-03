// Shared by the contact form and its API route. Relative import so a plain node script can test it.
import { COUNTRIES } from "./countries.ts";

export const FIELDS = ["name", "email", "phone", "company", "website", "message"] as const;
export type Field = (typeof FIELDS)[number];
export type Values = Record<Field, string> & { country: string };
export type Errors = Partial<Record<Field, string>>;

export function validateField(field: Field, values: Values): string {
  const v = String(values[field] ?? "").trim();
  switch (field) {
    case "name":
      if (!v) return "Enter your name.";
      if (!/^[\p{L}\p{M} '.]+$/u.test(v)) return "Use letters, spaces, apostrophes and full stops only.";
      return v.length < 2 || v.length > 60 ? "Name must be 2 to 60 characters." : "";
    case "email":
      if (!v) return "Enter your email address.";
      return v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Enter a valid email, like name@example.com." : "";
    case "phone": {
      if (!v) return "Enter your phone number.";
      if (!/^\d+$/.test(v)) return "Use digits only.";
      const c = COUNTRIES.find((x) => x.iso === values.country);
      if (!c) return "Choose a country code.";
      if (v.length >= c.min && v.length <= c.max) return "";
      return `Enter ${c.min === c.max ? c.min : `${c.min} to ${c.max}`} digits for ${c.name}.`;
    }
    case "company":
      if (!v) return "Enter your company name.";
      return v.length < 2 || v.length > 100 ? "Company must be 2 to 100 characters." : "";
    case "website":
      // optional
      return v && (v.length > 200 || !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(v)) ? "Enter a valid web address, like example.com." : "";
    case "message":
      if (!v) return "Enter your message.";
      return v.length < 10 || v.length > 2000 ? "Message must be 10 to 2000 characters." : "";
  }
}

export function validate(values: Values): Errors {
  const errors: Errors = {};
  for (const field of FIELDS) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}
