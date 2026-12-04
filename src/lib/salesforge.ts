// Server only: reads listener secrets. Never import this from a "use client" file.
// Relative .ts imports so plain node can run it (tests and the test-lead command).
import { randomUUID } from "node:crypto";
import { Webhook } from "standardwebhooks";
import { SALESFORGE_FORMS, type FormEntry } from "./salesforge-forms.ts";

type Env = Record<string, string | undefined>;
type Logger = Pick<Console, "info" | "warn" | "error">;
export type Listener = { url: string; secret?: string; token?: string };
export type Settings = { listener: (route?: string) => Listener | null; countryCode?: string };
export type Context = { page?: unknown; utm?: unknown };
export type Payload = Record<string, unknown> & { external_id: string; form: { id: string; name: string } };
export type Result = {
  delivered: boolean;
  status: number | null;
  body: string;
  webhookId: string | null;
  formId: string;
  listener: string | null;
  fallback: boolean;
};
export type Options = {
  retries?: number;
  timeoutMs?: number;
  delaysMs?: number[];
  fetch?: typeof fetch;
  settings?: Settings;
  env?: Env;
  logger?: Logger;
  forms?: Record<string, FormEntry>;
};

/** The one settings reader. This site has no admin area, so every value comes from env vars. */
export function getSalesforgeSettings(env: Env = process.env): Settings {
  const read = (key: string) => env[key]?.trim() || undefined;
  return {
    countryCode: read("SALESFORGE_DEFAULT_COUNTRY_CODE"),
    listener(route) {
      const suffix = route ? `_${route}` : "";
      const url = read(`SALESFORGE_INBOUND_URL${suffix}`);
      if (!url) return null;
      return { url, secret: read(`SALESFORGE_INBOUND_SECRET${suffix}`), token: read(`SALESFORGE_INBOUND_TOKEN${suffix}`) };
    },
  };
}

export function toInternationalPhone(raw: string, countryCode?: string): string {
  const phone = raw.replace(/[\s\-.()[\]]/g, "");
  if (phone.startsWith("+")) return phone;
  if (phone.startsWith("00")) return `+${phone.slice(2)}`;
  const digits = countryCode?.replace(/\D/g, "");
  if (!digits || !phone) return raw.trim();
  const local = phone.replace(/^0/, "");
  return local.startsWith(digits) && local.length >= digits.length + 8 ? `+${local}` : `+${digits}${local}`;
}

const LEAD_KEYS = ["name", "first_name", "last_name", "phone", "email", "city", "state", "pincode", "language", "notes", "product"];
const RESERVED = new Set([...LEAD_KEYS, "external_id", "form", "page", "utm"]);
const SECRET_NAME = /pass(word|wd)?|card|cvv|cvc|otp|token|secret/i;

const clean = (value: unknown, max = 200): string | undefined =>
  (typeof value === "string" || typeof value === "number" ? String(value).trim().slice(0, max) : "") || undefined;

function pick(source: unknown, limits: Record<string, number>) {
  const input = (source && typeof source === "object" ? source : {}) as Record<string, unknown>;
  const out = Object.entries(limits).flatMap(([key, max]) => {
    const value = clean(input[key], max);
    return value ? [[key, value]] : [];
  });
  return out.length ? Object.fromEntries(out) : undefined;
}

function buildPayload(formId: string, entry: FormEntry, submitted: Record<string, unknown>, context: Context, countryCode?: string): Payload {
  const lead: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(entry.fields)) {
    const value = clean(submitted[field], key === "notes" ? 4000 : 200);
    if (value) lead[key] = key === "phone" ? toInternationalPhone(value, countryCode) : value;
  }
  const page = pick(context.page, { url: 2000, title: 200 });
  const utm = pick(context.utm, { source: 200, medium: 200, campaign: 200, term: 200, content: 200 });
  const rule = entry.product;
  const product = !rule ? undefined : "fixed" in rule ? clean(rule.fixed) : "field" in rule ? clean(submitted[rule.field]) : clean(page?.title);
  if (product) lead.product = product;
  for (const field of entry.extras ?? []) {
    const value = clean(submitted[field]);
    if (value && !SECRET_NAME.test(field)) lead[RESERVED.has(field) ? `form_${field}` : field] = value;
  }
  return { ...lead, external_id: randomUUID(), form: { id: formId, name: entry.name }, ...(page && { page }), ...(utm && { utm }) };
}

const warned = new WeakMap<Logger, Set<string>>();
function warnOnce(logger: Logger, message: string) {
  const seen = warned.get(logger) ?? new Set<string>();
  warned.set(logger, seen);
  if (seen.has(message)) return;
  seen.add(message);
  logger.warn(message);
}

const unknownForm = (formId: string, logger: Logger): Result => {
  logger.error(`Salesforge: unknown form "${formId}", nothing sent`);
  return { delivered: false, status: null, body: "", webhookId: null, formId, listener: null, fallback: false };
};

/** Posts an already built body. Used for new leads and for --resend. Never throws. */
export async function deliverPayload(payload: Payload, options: Options = {}): Promise<Result> {
  const { retries = 3, timeoutMs = 10_000, delaysMs = [1_000, 5_000, 30_000], logger = console } = options;
  const formId = payload.form?.id;
  const entry = (options.forms ?? SALESFORGE_FORMS)[formId];
  if (!entry) return unknownForm(formId, logger);
  const result: Result = { delivered: false, status: null, body: "", webhookId: `lead_${payload.external_id}`, formId, listener: null, fallback: false };
  try {
    const settings = options.settings ?? getSalesforgeSettings(options.env);
    let listener = entry.route ? settings.listener(entry.route) : null;
    if (listener) result.listener = entry.route!;
    else {
      listener = settings.listener();
      if (listener) result.listener = "default";
      if (entry.route && listener) {
        result.fallback = true;
        warnOnce(logger, `Salesforge: no URL for route ${entry.route}, using the default listener`);
      }
    }

    const body = JSON.stringify(payload);
    if (!listener) warnOnce(logger, "Salesforge: no listener configured (SALESFORGE_INBOUND_URL is not set)");
    else {
      for (let attempt = 0; attempt <= retries; attempt++) {
        if (attempt) await new Promise((done) => setTimeout(done, delaysMs[Math.min(attempt, delaysMs.length) - 1] ?? 0));
        const headers: Record<string, string> = { "content-type": "application/json", "webhook-id": result.webhookId! };
        if (listener.secret) {
          const now = new Date();
          headers["webhook-timestamp"] = String(Math.floor(now.getTime() / 1000));
          headers["webhook-signature"] = new Webhook(listener.secret).sign(result.webhookId!, now, body);
        } else if (listener.token) headers.authorization = `Bearer ${listener.token}`;
        try {
          const response = await (options.fetch ?? fetch)(listener.url, { method: "POST", headers, body, signal: AbortSignal.timeout(timeoutMs) });
          result.status = response.status;
          result.body = await response.text().catch(() => "");
        } catch (error) {
          result.status = null;
          result.body = error instanceof Error ? error.name : "network error"; // not the message: it can hold the URL
          continue;
        }
        const { status } = result;
        // 409 = a lead with this phone already exists: delivered.
        if ((status >= 200 && status < 300) || status === 409) {
          result.delivered = true;
          if (status === 202 && /"status"\s*:\s*"test"/.test(result.body)) logger.info(`Salesforge: ${formId} received in test mode`);
          if (status === 202 && /"status"\s*:\s*"needs_review"/.test(result.body)) logger.warn(`Salesforge: ${formId} lead needs review (name or phone missing)`);
          return result;
        }
        if (status !== 408 && status !== 429 && status < 500) break;
      }
    }
  } catch {
    result.body = "could not sign or send"; // e.g. a malformed signing secret
  }
  // PERSONAL DATA: this line holds the visitor's details so the lead can be resent. Restrict log access.
  const { listener, status, webhookId } = result;
  logger.error(`Salesforge lead NOT delivered ${JSON.stringify({ formId, listener, status, webhookId, body: payload })}`);
  return result;
}

/** The one call every lead form makes. Never throws. */
export async function sendLeadToSalesforge(formId: string, submitted: Record<string, unknown>, context: Context = {}, options: Options = {}): Promise<Result> {
  const entry = (options.forms ?? SALESFORGE_FORMS)[formId];
  if (!entry) return unknownForm(formId, options.logger ?? console);
  const settings = options.settings ?? getSalesforgeSettings(options.env);
  return deliverPayload(buildPayload(formId, entry, submitted, context, settings.countryCode), { ...options, settings });
}
