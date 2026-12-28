import { buildIndex, detectLang, isFollowUp, search, smallTalk, type Doc, type Index } from "./search";
import { localAnswer, relevant, smallTalkReply } from "./answer";

/**
 * The Ask Me Anything assistant, run entirely in the browser. It searches the site's own pages (the static
 * /ask-index.json written at build time) and answers by quoting the best matches. Nothing is sent to a server.
 */

export type Turn = { role: "user" | "assistant"; content: string };
export type Source = { title: string; url: string };

const MAX_QUESTION = 1000;
const MAX_TURNS = 12;

let index: Promise<Index> | null = null;
function load(): Promise<Index> {
  return (index ??= fetch("/ask-index.json")
    .then((r) => {
      if (!r.ok) throw new Error("The assistant is unavailable right now.");
      return r.json() as Promise<Doc[]>;
    })
    .then(buildIndex)
    .catch((e) => {
      index = null; // try again on the next question
      throw e;
    }));
}

/** Text only, alternating roles, starting with the visitor, newest turns kept. */
function clean(input: Turn[]): Turn[] {
  const turns: Turn[] = [];
  for (const { role, content } of input.slice(-MAX_TURNS * 2)) {
    if (!content.trim()) continue;
    const text = content.trim().slice(0, role === "user" ? MAX_QUESTION : 4000);
    const last = turns[turns.length - 1];
    if (last?.role === role) last.content += `\n\n${text}`;
    else turns.push({ role, content: text });
  }
  while (turns[0]?.role === "assistant") turns.shift();
  return turns.slice(-MAX_TURNS);
}

export async function answer(history: Turn[]): Promise<{ text: string; sources: Source[] }> {
  const turns = clean(history);
  const question = turns[turns.length - 1]?.content ?? "";
  const users = turns.filter((t) => t.role === "user").map((t) => t.content);
  const said = turns.filter((t) => t.role === "assistant").map((t) => t.content);
  const lang = detectLang(question);
  const seed = said.length + question.length;
  const talk = smallTalk(question);
  if (talk) return { text: smallTalkReply(talk, lang, seed, said), sources: [] };

  // A short follow-up ("and the price?") is searched together with the question before it.
  const query = users.length > 1 && isFollowUp(question) ? `${users[users.length - 2]} ${question}` : question;
  const found = relevant(search(await load(), query, 8));
  const seen = new Set(said.flatMap((t) => [...t.matchAll(/\]\((\/[^)\s]*|https?:[^)\s]+)\)/g)].map((m) => m[1])));
  const sources = found.slice(0, 3).filter((h, i, a) => a.findIndex((x) => x.doc.url === h.doc.url) === i).map((h) => ({ title: h.doc.title, url: h.doc.url }));
  return { text: localAnswer(question, lang, found, seen, seed), sources };
}
