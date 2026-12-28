"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import "./signature.css";

/*
 * Home hero visual, "real-time sync and speed": a 4-step live chat played in two synchronised windows,
 * the customer's product (left) and the Frubia agent view (right), with a light pulse travelling between them.
 * Auto-plays every 4.5s with a progress fill in the active step pill; Play/Pause and the pills take over.
 * Starts paused with reduced motion. The conversation is illustrative sample content.
 */

const STEP_MS = 4500;
const STEPS = [
  { name: "Customer Asks", status: "Waiting", tone: "", caption: "A question arrives from inside the product." },
  { name: "Auto-Assigned", status: "Assigned · Priya S.", tone: "", caption: "Frubia picks an available agent with capacity." },
  { name: "Reply Never Missed", status: "Replied · SLA Met", tone: "green", caption: "The reply lands in both windows before the target." },
  { name: "Rated On Close", status: "Closed · Rated", tone: "gold", caption: "The chat closes into a rating prompt." },
];
const STAR = "m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z";
const Star = ({ className = "" }: { className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d={STAR} /></svg>;
const fmt = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/** Shown for steps from..to; collapses out when its range ends, and new parts wait for that to finish. */
function Part({ step, prev, tick, from, to = 9, late, anim, className, children, ...rest }: { step: number; prev: number; tick: number; from: number; to?: number; late?: boolean; anim: "right" | "left" | "pop" | "fade"; className: string; children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const ends = prev >= from && prev <= to && !(step >= from && step <= to);
  const [doneTick, setDoneTick] = useState(-1);
  useEffect(() => {
    if (!ends) return;
    const t = setTimeout(() => setDoneTick(tick), 330);
    return () => clearTimeout(t);
  }, [ends, tick]);
  const leaving = ends && doneTick !== tick;
  if (!(step >= from && step <= to) && !leaving) return null;
  return <div {...rest} className={`${className} lc-in-${anim} ${leaving ? "lc-out" : ""} ${late ? "lc-late" : ""}`}>{children}</div>;
}

const reducedMotion = {
  subscribe: (cb: () => void) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
  get: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  server: () => false,
};

export default function LiveChatDemo() {
  const [step, setStep] = useState(0);
  const [prev, setPrev] = useState(0);
  const [tick, setTick] = useState(0);
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, reducedMotion.server);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState(0);
  const [burst, setBurst] = useState(0);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const sla = useRef<HTMLSpanElement>(null);
  const state = useRef({ step: 0, progress: 0, slaMs: 0, playing: true });
  useEffect(() => { state.current.playing = playing; }, [playing]);

  const go = useCallback((n: number) => {
    const s = state.current;
    setPrev(s.step);
    s.step = n; s.progress = 0;
    if (n === 0) s.slaMs = 0;
    fills.current.forEach((f, i) => f?.style.setProperty("--p", i < n ? "1" : "0"));
    if (sla.current) sla.current.textContent = n >= 2 ? `${fmt(s.slaMs)} ✓` : fmt(s.slaMs);
    setStep(n); setTick((t) => t + 1); setRating(0); setPreview(0);
  }, []);

  useEffect(() => {
    let last = performance.now(), raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(now - last, 100); last = now;
      const s = state.current;
      if (s.playing) {
        if (s.step < 2) { s.slaMs += dt; if (sla.current) sla.current.textContent = fmt(s.slaMs); }
        s.progress += dt / STEP_MS;
        if (s.progress >= 1) go((s.step + 1) % 4);
        fills.current[s.step]?.style.setProperty("--p", Math.min(s.progress, 1).toFixed(4));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [go]);

  // Step 4: the customer's stars fill in, then a 5-star rating lands with a sparkle.
  useEffect(() => {
    if (step !== 3) return;
    const timers = [1, 2, 3, 4, 5].map((k) => setTimeout(() => { if (k < 5) setPreview(k); else { setRating(5); setBurst((b) => b + 1); } }, 900 + k * 160));
    return () => timers.forEach(clearTimeout);
  }, [step]);

  const rate = (n: number) => { setRating(n); setPreview(0); setBurst((b) => b + 1); };
  const togglePlay = () => { const on = !playing; state.current.playing = on; setChoice(on); };
  const lit = preview || rating;
  const status = step === 3 && rating ? `Closed · ${rating}★` : STEPS[step].status;
  const p = { step, prev, tick };

  return (
    <div className="lc" data-own>
      <ol className="lc-steps" aria-label="How a chat is handled">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" className={`lc-pill ${i < step ? "is-done" : ""}`} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
              <span className="lc-fill" ref={(el) => { fills.current[i] = el; }} aria-hidden="true" />
              <span className="lc-n">{i + 1}</span>{s.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="lc-demo">
        <div className="lc-card" aria-label="Customer view: product01.app">
          <div className="lc-chrome"><span className="lc-dots" aria-hidden="true"><i /><i /><i /></span><span className="lc-url">product01.app/login</span></div>
          <div className="lc-app">
            <div className="lc-wire" aria-hidden="true"><span /><span /></div>
            <div className="lc-widget">
              <div className="lc-whead"><span className="lc-av">SA</span><div><b>Support Agent Demo</b><small>Online</small></div></div>
              <div className="lc-wbody" aria-live="polite">
                <Part {...p} from={0} to={2} anim="right" className="lc-msg lc-cust">Hi, I can&apos;t sign in to my account<small>Just now</small></Part>
                <Part {...p} from={1} to={1} anim="fade" className="lc-typing" aria-label="Agent is typing"><i /><i /><i /></Part>
                <Part {...p} from={2} to={2} anim="pop" className="lc-msg lc-agent">Sorry about that! I&apos;ve sent a password reset link to your email.<small>Priya S. · Support</small></Part>
                <Part {...p} from={3} anim="pop" late={prev === 2} className="lc-rate">
                  {burst > 0 && <span className="lc-glow" key={burst} aria-hidden="true" />}
                  <span className="lc-closed">✓ Chat closed · Resolved</span>
                  <p id="lc-rate-label">How was your support today?</p>
                  <div className="lc-stars" role="radiogroup" aria-labelledby="lc-rate-label" onMouseLeave={() => setPreview(0)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={`lc-star ${n <= lit ? "is-lit" : ""}`} onMouseEnter={() => setPreview(n)} onClick={() => rate(n)}><Star /></button>
                    ))}
                    <span className="lc-sparks" key={burst} aria-hidden="true">{burst > 0 && Array.from({ length: 10 }, (_, k) => <i key={k} style={{ "--a": `${k * 36}deg`, "--k": k } as React.CSSProperties} />)}</span>
                  </div>
                  {rating > 0 && <span className="lc-thanks">Thanks! You rated {rating}/5.</span>}
                </Part>
              </div>
              <div className="lc-input" aria-hidden="true"><span>Type a message…</span><i /></div>
            </div>
          </div>
        </div>

        <div className="lc-sync" aria-hidden="true">
          <span className="lc-track"><span className="lc-runner"><i /></span></span>
          <span className="lc-hub" key={step}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3" /></svg></span>
        </div>

        <div className="lc-card" aria-label="Agent view: Frubia chats">
          <div className="lc-chrome"><span className="lc-dots" aria-hidden="true"><i /><i /><i /></span><span className="lc-url">Frubia · Chats</span></div>
          <div className="lc-dash">
            <div className="lc-dtop"><b>Live Chats</b><span className={`lc-sla ${step >= 2 ? "is-met" : ""}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></svg>SLA <span ref={sla}>0:00</span></span></div>
            <div className="lc-ticket">
              <span className="lc-avatar">AK</span>
              <div className="lc-tmain"><b>Alex K. · product01.app</b><span>Hi, I can&apos;t sign in to my account</span></div>
              <span className={`lc-status ${STEPS[step].tone}`} key={status} aria-live="polite">{status}</span>
            </div>
            <div className="lc-thread">
              <Part {...p} from={0} anim="right" className="lc-msg lc-cust">Hi, I can&apos;t sign in to my account<small>Alex K.</small></Part>
              <Part {...p} from={1} anim="left" className="lc-assign"><span className="lc-avatar is-agent">PS</span><span>Auto-assigned to <b>Priya S.</b> · available, lowest load</span></Part>
              <Part {...p} from={1} to={1} anim="fade" className="lc-typing" aria-label="Priya is typing"><i /><i /><i /></Part>
              <Part {...p} from={2} anim="pop" className="lc-msg lc-agent">Sorry about that! I&apos;ve sent a password reset link to your email.<small>You · Priya S.</small></Part>
              <Part {...p} from={3} anim="pop" className="lc-rated"><span className="lc-mini" aria-hidden="true">{Array.from({ length: rating }, (_, k) => <Star key={k} />)}</span>{rating ? `Rated ${rating}/5 · ${rating >= 4 ? "Happy customer" : "Follow-up suggested"}` : "Customer is rating…"}</Part>
            </div>
          </div>
        </div>
      </div>

      <div className="lc-caption">
        <span aria-live="polite"><b>Step {step + 1} of 4 · {STEPS[step].name}.</b> {STEPS[step].caption}</span>
        <button type="button" className="lc-play" aria-pressed={playing} aria-label={playing ? "Pause the demo" : "Play the demo"} onClick={togglePlay}>
          {playing
            ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" /></svg>}
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <p className="sr-only">Illustration: a customer asks a question in a product&apos;s chat widget; Frubia assigns it to an agent, the reply appears in both windows within the SLA, and the customer rates the chat when it closes. Sample conversation.</p>
    </div>
  );
}
