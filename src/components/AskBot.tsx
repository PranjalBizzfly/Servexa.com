"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useFloatLift } from "./useFloatLift";
import "./ask-bot.css";

/**
 * Ask Me Anything: a floating launcher on every page that opens a chat with the Frubia assistant (/api/ask).
 * The conversation is kept for the browser session (sessionStorage) and sent with each question, so follow-ups work.
 */

type Source = { title: string; url: string };
type Msg = { id: string; role: "user" | "assistant"; content: string; sources?: Source[]; error?: string; pending?: boolean };

const WELCOME = "Hi! I'm your Frubia assistant. Ask me anything about Frubia, its features, pricing, integrations, or how to use the platform.";
const SUGGESTED = ["What is Frubia?", "What features does Frubia offer?", "How does ticket management work?", "What are the available pricing plans?", "How do integrations work?", "How can I get started?"];
const STORE = "frubia-ama";
const MAX = 1000;

const uid = () => Math.random().toString(36).slice(2, 10);

export default function AskBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const lift = useFloatLift();
  const abort = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  // Nothing is saved until this session's chat has been restored, so an empty list never overwrites it.
  const [restored, setRestored] = useState(false);

  // Restore this session's chat once, then keep it saved.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as { msgs?: Msg[]; open?: boolean } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage after hydration
      if (saved?.msgs) setMsgs(saved.msgs.filter((m) => !m.pending));
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try { sessionStorage.setItem(STORE, JSON.stringify({ msgs: msgs.filter((m) => !m.pending).slice(-40) })); } catch {}
  }, [msgs, restored]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = list.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 160) el.scrollTop = el.scrollHeight;
  }, [msgs]);
  const close = useCallback(() => {
    setOpen(false);
    // On phones the launcher is hidden while the chat covers the screen: show it again before moving focus to it.
    document.documentElement.classList.remove("ama-open");
    launcher.current?.focus();
  }, []);
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; input.current?.focus(); });
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    document.documentElement.classList.toggle("ama-open", true);
    return () => { removeEventListener("keydown", onKey); document.documentElement.classList.remove("ama-open"); };
  }, [open, close]);

  const ask = useCallback(async (question: string, history: Msg[]) => {
    const q = question.trim().slice(0, MAX);
    if (!q) return;
    const user: Msg = { id: uid(), role: "user", content: q };
    const reply: Msg = { id: uid(), role: "assistant", content: "", pending: true };
    const convo = [...history, user];
    setMsgs([...convo, reply]);
    setDraft("");
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    const patch = (p: Partial<Msg>) => setMsgs((all) => all.map((m) => (m.id === reply.id ? { ...m, ...p } : m)));
    let text = "";
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: convo.filter((m) => !m.error && m.content).map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message || "The assistant is unavailable right now.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let done = false;
      while (!done) {
        const r = await reader.read();
        if (r.done) break;
        buf += dec.decode(r.value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const raw = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!raw) continue;
          const ev = JSON.parse(raw) as { t: string; v?: string; sources?: Source[]; message?: string };
          if (ev.t === "meta") patch({ sources: ev.sources });
          else if (ev.t === "delta") { text += ev.v ?? ""; patch({ content: text }); }
          else if (ev.t === "error") throw new Error(ev.message || "The answer was interrupted.");
          else if (ev.t === "done") done = true;
        }
      }
      if (!done && !text) throw new Error("No answer came back. Please try again.");
      patch({ pending: false });
    } catch (e) {
      if ((e as Error).name === "AbortError") patch({ pending: false, content: text || "Stopped.", error: undefined });
      else patch({ pending: false, error: e instanceof TypeError ? "Can't reach the assistant. Check your connection and try again." : (e as Error).message });
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }, []);

  const send = (q = draft) => { if (!busy && q.trim()) void ask(q, msgs); };
  const retry = (failed: Msg) => {
    const i = msgs.findIndex((m) => m.id === failed.id);
    const question = msgs[i - 1];
    if (!busy && question?.role === "user") void ask(question.content, msgs.slice(0, i - 1));
  };
  const reset = () => { abort.current?.abort(); setMsgs([]); setDraft(""); input.current?.focus(); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };

  const started = msgs.some((m) => m.role === "user");

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className="ama-launcher"
        data-open={open || undefined}
        style={{ bottom: `calc(${lift}px + 0.75rem + var(--float-stack, 0px))` }}
        aria-label={open ? "Close Ask Me Anything" : "Open Ask Me Anything chat"}
        aria-expanded={open}
        aria-controls="ama-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <svg className="ama-ico-chat" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16H6.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M8.5 8.5h7M8.5 11.5h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        <svg className="ama-ico-close" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="ama-tip" aria-hidden="true">Ask Me Anything</span>
      </button>

      <section id="ama-panel" className="ama-panel" data-open={open || undefined} role="dialog" aria-modal="false" aria-labelledby="ama-title" hidden={!open} style={{ ["--ama-lift" as string]: `${lift}px` }}>
        <header className="ama-head">
          <span className="ama-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z" fill="currentColor" /><path d="M18.5 15l.8 2 2 .7-2 .8-.8 2-.7-2-2-.8 2-.7z" fill="currentColor" opacity=".7" /></svg>
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="ama-title">Ask Me Anything</h2>
            <p><span className="ama-dot" aria-hidden="true" />Frubia assistant</p>
          </div>
          {started && (
            <button type="button" className="ama-icon-btn" onClick={reset} aria-label="Start a new chat" title="New chat">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
          <button type="button" className="ama-icon-btn" onClick={close} aria-label="Close chat" title="Close">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </header>

        <div ref={list} className="ama-list" role="log" aria-live="polite" aria-relevant="additions text">
          <div className="ama-msg ama-bot"><div className="ama-bubble"><p>{WELCOME}</p></div></div>
          {!started && (
            <div className="ama-suggest" aria-label="Suggested questions">
              {SUGGESTED.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}
            </div>
          )}
          {msgs.map((m) => (
            <div key={m.id} className={`ama-msg ${m.role === "user" ? "ama-user" : "ama-bot"}`}>
              {(m.role === "user" || m.content || m.pending) && <div className="ama-bubble">
                {m.role === "user" ? <p>{m.content}</p> : m.content ? <Markdown text={m.content} onNavigate={() => matchMedia("(max-width: 639px)").matches && setOpen(false)} /> : m.pending ? <Typing /> : null}
                {m.pending && m.content && <span className="ama-caret" aria-hidden="true" />}
              </div>}
              {m.role === "assistant" && !m.pending && !m.error && m.sources && m.sources.length > 0 && (
                <div className="ama-sources" aria-label="Sources">
                  {m.sources.map((s) => <Link key={s.url} href={s.url} onClick={() => matchMedia("(max-width: 639px)").matches && setOpen(false)}>{s.title}</Link>)}
                </div>
              )}
              {m.error && (
                <div className="ama-error" role="alert">
                  <span>{m.error}</span>
                  <button type="button" onClick={() => retry(m)} disabled={busy}>Retry</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <form className="ama-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label htmlFor="ama-input" className="sr-only">Your question</label>
          <textarea
            id="ama-input"
            ref={input}
            rows={1}
            value={draft}
            maxLength={MAX}
            aria-describedby="ama-limit"
            aria-invalid={draft.length >= MAX || undefined}
            placeholder="Ask about features, pricing, setup…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 120)}px`; }}
          />
          {busy ? (
            <button type="button" className="ama-send" onClick={() => abort.current?.abort()} aria-label="Stop answer" title="Stop">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /></svg>
            </button>
          ) : (
            <button type="submit" className="ama-send" disabled={!draft.trim()} aria-label="Send question" title="Send">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </form>
        <p className="ama-foot">
          Answers use Frubia&apos;s published website and product guide.{" "}
          <span id="ama-limit" aria-live="polite" className={draft.length >= MAX ? "ama-limit is-full" : "ama-limit"}>
            {draft.length >= MAX ? `Limit reached: questions can be up to ${MAX} characters.` : draft.length > MAX - 100 ? `${MAX - draft.length} characters left` : ""}
          </span>
        </p>
      </section>
    </>
  );
}

function Typing() {
  return <span className="ama-typing" role="status" aria-label="Assistant is typing"><i /><i /><i /></span>;
}

/** Small, safe Markdown: paragraphs, lists, **bold**, _italic_, `code` and links (site paths or http/https only). */
function Markdown({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const inline = (s: string, key: string): ReactNode[] => {
    const out: ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(?<![\w*])[_*]([^_*\n]+)[_*](?![\w*])|`([^`]+)`/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let n = 0;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push(s.slice(last, m.index));
      const k = `${key}-${n++}`;
      if (m[1]) {
        const href = m[2];
        if (href.startsWith("/") && !href.startsWith("//")) out.push(<Link key={k} href={href} onClick={onNavigate}>{m[1]}</Link>);
        else if (/^https?:\/\//.test(href)) out.push(<a key={k} href={href} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
        else out.push(m[1]);
      } else if (m[3]) out.push(<strong key={k}>{m[3]}</strong>);
      else if (m[4]) out.push(<em key={k}>{m[4]}</em>);
      else if (m[5]) out.push(<code key={k}>{m[5]}</code>);
      last = re.lastIndex;
    }
    if (last < s.length) out.push(s.slice(last));
    return out;
  };
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ""), `${i}-${j}`)}</li>)}</ul>;
        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*\d+[.)]\s+/, ""), `${i}-${j}`)}</li>)}</ol>;
        // A lead-in line followed by a list ("Steps:\n1. …").
        const firstList = lines.findIndex((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l));
        if (firstList > 0 && lines.slice(firstList).every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) {
          const ordered = /^\s*\d/.test(lines[firstList]);
          const items = lines.slice(firstList).map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ""), `${i}-l${j}`)}</li>);
          return <div key={i}><p>{inline(lines.slice(0, firstList).join(" "), `${i}-p`)}</p>{ordered ? <ol>{items}</ol> : <ul>{items}</ul>}</div>;
        }
        return <p key={i}>{lines.flatMap((l, j) => (j ? [<br key={`br${j}`} />, ...inline(l, `${i}-${j}`)] : inline(l, `${i}-${j}`)))}</p>;
      })}
    </>
  );
}
