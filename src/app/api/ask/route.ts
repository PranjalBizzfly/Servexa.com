import Anthropic from "@anthropic-ai/sdk";
import { kbIndex } from "@/lib/ask/kb";
import { detectLang, isFollowUp, search, smallTalk } from "@/lib/ask/search";
import { SYSTEM_PROMPT, contextBlock, localAnswer, relevant, smallTalkReply } from "@/lib/ask/answer";

/**
 * Ask Me Anything. POST { messages: [{ role, content }] } -> newline-delimited JSON:
 *   {"t":"meta","mode":"ai"|"kb","sources":[{title,url}]}  then  {"t":"delta","v":"…"}…  then  {"t":"done"}
 *   or {"t":"error","message":"…"} if the answer breaks off.
 * With ANTHROPIC_API_KEY (or ANTHROPIC_AUTH_TOKEN) set, Claude writes the answer from the retrieved passages.
 * Without it, or when the model cannot be reached, the answer is built from the same passages.
 * The key stays on the server; nothing about it is sent to the browser.
 */
export const maxDuration = 60;

const MODEL = process.env.ASK_MODEL || "claude-opus-5-5";
const MAX_QUESTION = 1000;
const MAX_TURNS = 12;
const LIMIT = { count: 20, windowMs: 60_000 };

type Turn = { role: "user" | "assistant"; content: string };

// Per-visitor rate limit, in memory (per server instance).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > LIMIT.windowMs) hits.delete(k);
  return recent.length > LIMIT.count;
}

let client: Anthropic | null | undefined;
function ai(): Anthropic | null {
  if (client === undefined) client = process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN ? new Anthropic({ timeout: 45_000, maxRetries: 1 }) : null;
  return client;
}

/** Clean history: text only, alternating roles, starting with the visitor, newest turns kept. */
function clean(input: unknown): Turn[] | null {
  if (!Array.isArray(input)) return null;
  const turns: Turn[] = [];
  for (const m of input.slice(-MAX_TURNS * 2)) {
    if (!m || typeof m !== "object") continue;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) continue;
    const text = content.trim().slice(0, role === "user" ? MAX_QUESTION : 4000);
    const last = turns[turns.length - 1];
    if (last?.role === role) last.content += `\n\n${text}`;
    else turns.push({ role, content: text });
  }
  while (turns[0]?.role === "assistant") turns.shift();
  return turns.length && turns[turns.length - 1].role === "user" ? turns.slice(-MAX_TURNS) : null;
}

const enc = new TextEncoder();
const line = (o: object) => enc.encode(JSON.stringify(o) + "\n");

/** Sends text in small pieces so the local answer appears the same way as a streamed one. */
async function* chunks(text: string) {
  for (const piece of text.match(/\S+\s*|\s+/g) ?? []) {
    yield piece;
    await new Promise((r) => setTimeout(r, 8));
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
  if (limited(ip)) return Response.json({ message: "You're sending questions very quickly. Please wait a moment and try again." }, { status: 429 });

  const body = (await request.json().catch(() => null)) as { messages?: unknown } | null;
  const turns = clean(body?.messages);
  if (!turns) return Response.json({ message: "Please type a question." }, { status: 400 });

  const question = turns[turns.length - 1].content;
  const users = turns.filter((t) => t.role === "user").map((t) => t.content);
  const lang = detectLang(question);
  const talk = smallTalk(question);
  // A short follow-up ("and the price?") is searched together with the question before it.
  const query = users.length > 1 && isFollowUp(question) ? `${users[users.length - 2]} ${question}` : question;
  const found = talk ? [] : relevant(search(kbIndex(), query, 8));
  const seen = new Set(turns.filter((t) => t.role === "assistant").flatMap((t) => [...t.content.matchAll(/\]\((\/[^)\s]*|https?:[^)\s]+)\)/g)].map((m) => m[1])));
  const said = turns.filter((t) => t.role === "assistant").map((t) => t.content);
  const seed = said.length + question.length;
  const sources = found.slice(0, 3).filter((h, i, a) => a.findIndex((x) => x.doc.url === h.doc.url) === i).map((h) => ({ title: h.doc.title, url: h.doc.url }));
  const local = () => (talk ? smallTalkReply(talk, lang, seed, said) : localAnswer(question, lang, found, seen, seed));

  const model = ai();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const sendLocal = async (note?: string) => {
        controller.enqueue(line({ t: "meta", mode: "kb", sources: talk ? [] : sources }));
        for await (const v of chunks(local() + (note ? `\n\n_${note}_` : ""))) controller.enqueue(line({ t: "delta", v }));
        controller.enqueue(line({ t: "done" }));
      };
      try {
        if (!model) return await sendLocal();
        const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((t, i) =>
          i === turns.length - 1 ? { role: "user", content: `${contextBlock(found)}\n\nVisitor's message: ${t.content}` } : { role: t.role, content: t.content },
        );
        const s = model.beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 8000,
            system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
            messages,
            output_config: { effort: "low" },
            // If the model declines, the API retries on a fallback model in the same call.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
          },
          { signal: request.signal },
        );
        let wrote = false;
        try {
          for await (const ev of s) {
            if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
              if (!wrote) controller.enqueue(line({ t: "meta", mode: "ai", sources }));
              wrote = true;
              controller.enqueue(line({ t: "delta", v: ev.delta.text }));
            }
          }
          const final = await s.finalMessage();
          if (!wrote) {
            // Nothing written (declined, or an empty reply): answer from the passages instead.
            return await sendLocal();
          }
          if (final.stop_reason === "max_tokens") controller.enqueue(line({ t: "delta", v: "…" }));
          controller.enqueue(line({ t: "done" }));
        } catch (error) {
          logError(error);
          if (!wrote) return await sendLocal();
          controller.enqueue(line({ t: "error", message: "The answer was interrupted. Please try again." }));
        }
      } catch (error) {
        logError(error);
        controller.enqueue(line({ t: "error", message: "Something went wrong. Please try again." }));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

/** Server log only: the error class and status, never the key or the request. */
function logError(error: unknown) {
  if (error instanceof Anthropic.AuthenticationError) console.error("[ask] Claude API key rejected (401). Falling back to the knowledge base.");
  else if (error instanceof Anthropic.RateLimitError) console.error("[ask] Claude API rate limited (429).");
  else if (error instanceof Anthropic.APIError) console.error(`[ask] Claude API error ${error.status ?? ""}`.trim());
  else if (error instanceof Error && error.name === "AbortError") return;
  else console.error("[ask] Unexpected error", error instanceof Error ? error.message : error);
}
