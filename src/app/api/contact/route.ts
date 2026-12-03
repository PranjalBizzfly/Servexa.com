import { appendFile, mkdir } from "node:fs/promises";
import { EOL } from "node:os";
import path from "node:path";
import { FIELDS, validate, type Values } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ message: "Invalid request." }, { status: 400 });

  const input = body as Record<string, unknown>;
  const text = (key: string) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  const values = { country: text("country"), ...Object.fromEntries(FIELDS.map((f) => [f, text(f)])) } as Values;

  const errors = validate(values);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  // Saved on this server, one JSON object per line. Success is reported only after the write.
  try {
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "contact-submissions.jsonl"), JSON.stringify({ receivedAt: new Date().toISOString(), ...values }) + EOL);
  } catch (error) {
    console.error("Contact message not saved", error);
    return Response.json({ message: "Your message was not saved. Please try again later." }, { status: 500 });
  }
  return Response.json({ ok: true, message: "Thank you. Your message has been submitted." });
}
