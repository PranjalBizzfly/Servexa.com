"use client";
import { useEffect, useRef } from "react";
import { METRICS, type Metric } from "@/content/metrics";
import "./signature.css";

/*
 * Home metrics strip: each number counts up from 0 when it scrolls into view; the SLA ring draws around its figure
 * and the rating stars fill in sequence (the last one partly, to the decimal). The server renders the final values,
 * so the strip reads correctly without JavaScript and with reduced motion.
 */
const STAR = "m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z";
const text = (m: Metric, v: number) => `${m.prefix ?? ""}${v.toFixed(m.decimals ?? 0)}${m.suffix ?? ""}`;

function Viz({ m }: { m: Metric }) {
  if (m.viz === "ring") return null;
  if (m.viz === "speed") return <span className="ms-speed" aria-hidden="true"><i /></span>;
  if (m.viz === "live") return <span className="ms-live"><i aria-hidden="true" />Always online</span>;
  return (
    <span className="ms-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => (
        <span key={k} className="ms-star" style={{ "--k": k, "--f": Math.max(0, Math.min(1, m.value - k)).toFixed(2) } as React.CSSProperties}>
          <svg viewBox="0 0 24 24" fill="currentColor"><path d={STAR} /></svg>
          <span className="ms-gold"><svg viewBox="0 0 24 24" fill="currentColor"><path d={STAR} /></svg></span>
        </span>
      ))}
    </span>
  );
}

export default function MetricsStrip() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { el.classList.add("is-in"); return; }
    el.classList.add("is-armed");
    const nums = [...el.querySelectorAll<HTMLElement>("[data-i]")];
    nums.forEach((n) => { n.textContent = text(METRICS[+n.dataset.i!], 0); });
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.add("is-in");
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min((now - t0) / 1700, 1), ease = 1 - Math.pow(1 - k, 3);
        nums.forEach((n) => { const m = METRICS[+n.dataset.i!]; n.textContent = text(m, m.value * ease); });
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="ms" aria-label="Frubia in numbers" data-own>
      <ul className="ms-grid">
        {METRICS.map((m, i) => (
          <li key={m.label} className="ms-card" style={{ "--i": i } as React.CSSProperties}>
            <div className="ms-viz">
              {m.viz === "ring" ? (
                <span className="ms-ring" style={{ "--v": m.value } as React.CSSProperties}>
                  <svg viewBox="0 0 112 112" aria-hidden="true"><circle className="ms-ring-bg" cx="56" cy="56" r="50" /><circle className="ms-ring-fg" cx="56" cy="56" r="50" pathLength={100} /></svg>
                  <b className="ms-num" data-i={i}>{text(m, m.value)}</b>
                </span>
              ) : <b className="ms-num" data-i={i}>{text(m, m.value)}</b>}
              <Viz m={m} />
            </div>
            <span className="ms-label">{m.label}</span>
            <small className="ms-note">{m.note}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
