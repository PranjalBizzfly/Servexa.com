"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { METRICS, type Metric } from "@/content/metrics";

/*
 * Metrics strip: the approved figures from src/content/metrics.ts count up as the strip enters the viewport while a
 * glowing ring draws in around each one; then a light keeps circling every ring. The server renders the final
 * values, so without JavaScript (or with reduced motion) the numbers are simply shown.
 */
const pct = (m: Metric) => (m.viz === "ring" ? m.value : m.viz === "stars" ? (m.value / 5) * 100 : 100);
const text = (m: Metric, v: number) => `${m.prefix ?? ""}${v.toFixed(m.decimals ?? 0)}${m.suffix ?? ""}`;
const ORBIT = { speed: "3.2s", ring: "7s", stars: "9s", live: "12s" } as const;

export default function LuxeMetrics() {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const grid = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const cards = [...grid.querySelectorAll<HTMLElement>(".lx-m")];
    grid.classList.add("is-armed");
    cards.forEach((c, i) => { c.querySelector("[data-val]")!.textContent = text(METRICS[i], 0); });
    const timers: number[] = [];
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const card = e.target as HTMLElement, i = cards.indexOf(card), m = METRICS[i], out = card.querySelector("[data-val]")!;
      card.classList.add("is-in");
      timers.push(window.setTimeout(() => {
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / 1700), ease = 1 - Math.pow(1 - p, 3);
          out.textContent = text(m, m.value * ease);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, i * 110 + 150));
    }), { threshold: 0.35 });
    cards.forEach((c) => io.observe(c));
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  return (
    <section className="lx-sec" aria-labelledby="lx-m-title">
      <div className="lx-wrap">
        <header className="lx-head">
          <span className="lx-kicker">Frubia At A Glance</span>
          <h2 id="lx-m-title">Fast, Measured And Always On</h2>
          <p>Every chat and ticket runs on the same clock, so the numbers your team sees are the numbers customers feel.</p>
        </header>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs><linearGradient id="lx-m-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563eb" /><stop offset=".5" stopColor="#1677e8" /><stop offset="1" stopColor="#174fb0" /></linearGradient></defs>
        </svg>
        <ul ref={ref} className="lx-m-grid">
          {METRICS.map((m, i) => (
            <li key={m.label} className="lx-m" style={{ "--i": i, "--orbit": ORBIT[m.viz] } as CSSProperties}>
              <div className="lx-ringbox">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle className="lx-m-track" cx="60" cy="60" r="52" />
                  <circle className="lx-m-arc" cx="60" cy="60" r="52" pathLength={100} style={{ "--off": (100 - pct(m)).toFixed(1) } as CSSProperties} />
                  <g className="lx-m-orbit"><circle className="lx-m-dot" cx="60" cy="8" r="3.6" /></g>
                </svg>
                <div className="lx-m-val" data-val>{text(m, m.value)}</div>
              </div>
              <h3>{m.label}</h3>
              <p>{m.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
