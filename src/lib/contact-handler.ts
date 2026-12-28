// The contact form's submit logic, apart from the route file so tests can inject fetch, env and disk.
import { appendFile, mkdir } from "node:fs/promises";
import { EOL } from "node:os";
import path from "node:path";
import { COUNTRIES } from "./countries.ts";
import { getSalesforgeSettings, sendLeadToSalesforge, type Options } from "./salesforge.ts";
import { FIELDS, consentError, validate, type Values } from "./validate.ts";

export type Deps = {
  /** Runs work after the response has been sent. */
  defer: (task: () => Promise<unknown>) => void;
  save?: (line: string) => Promise<void>;
  salesforge?: Options;
};

async function saveToDisk(line: string) {
  const dir = path.join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "contact-submissions.jsonl"), line);
}

export async function handleContact(request: Request, { defer, save = saveToDisk, salesforge = {} }: Deps): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ message: "Invalid request." }, { status: 400 });

  const input = body as Record<string, unknown>;
  const text = (key: string) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  const values = { country: text("country"), ...Object.fromEntries(FIELDS.map((f) => [f, text(f)])) } as Values;
  // The extra topic field only belongs to "Other"; drop anything sent with another topic.
  if (values.topic !== "Other") values.topicOther = "";

  const errors: Record<string, string> = { ...validate(values) };
  const consent = consentError(input.consent);
  if (consent) errors.consent = consent;
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  // The form holds the national number; add the chosen dial code. Italy keeps its leading 0.
  const dial = COUNTRIES.find((c) => c.iso === values.country)!.dial;
  const national = values.country === "IT" ? values.phone : values.phone.replace(/^0/, "");
  const send = () =>
    defer(() => sendLeadToSalesforge("contact", { ...values, phone: `${dial}${national}` }, { page: input.page, utm: input.utm }, salesforge));

  // Saved on this server, one JSON object per line.
  try {
    const receivedAt = new Date().toISOString();
    // Consent is stored with the message (when it was given), not sent on to Salesforge.
    await save(JSON.stringify({ receivedAt, ...values, consent: true, consentAt: receivedAt }) + EOL);
  } catch (error) {
    console.error("Contact message not saved", error);
    // A read-only host (serverless) cannot write the file. With a listener set, Salesforge is the
    // record: an undelivered lead is logged in full by the sender.
    const settings = salesforge.settings ?? getSalesforgeSettings(salesforge.env);
    if (!settings.listener()) {
      send(); // logs the lead as NOT delivered
      return Response.json({ message: "Your message was not saved. Please try again later." }, { status: 500 });
    }
  }
  send();
  return Response.json({ ok: true, message: "Thank you. Your message has been submitted." });
}
