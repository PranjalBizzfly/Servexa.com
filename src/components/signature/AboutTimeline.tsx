"use client";
import { useEffect, useRef } from "react";
import "./signature.css";

/*
 * About page, "story and growth": a vertical timeline whose spine draws downward as you scroll, with milestone
 * cards unfolding outward from it on alternating sides like hinged glass panels (rotateY 20deg → 0, lux3d.css), with
 * large step numbers drifting behind them at their own depth as the page scrolls. Frubia has not published company milestones (dates,
 * launches), so the timeline tells the story every request follows, from the About page's own copy:
 * "Teams connect products, receive requests, route them to the right team, and track every resolution to a
 * customer rating." Real company milestones can replace STORY once they are confirmed.
 */
const STORY = [
  { kicker: "Connect", title: "Connect Your Products", text: "One product or dozens: each one your team supports connects to a single Frubia workspace." },
  { kicker: "Receive", title: "Receive Every Request", text: "Customers raise issues and start chats from inside the product they are already using." },
  { kicker: "Route", title: "Route To The Right Team", text: "Each request goes to an available person with capacity, so nothing waits in a shared inbox." },
  { kicker: "Track", title: "Track To Resolution", text: "An owner, SLA timers and a full timeline follow every ticket until it is resolved." },
  { kicker: "Close", title: "Close With A Rating", text: "The customer rates the outcome, and every rating lands with the agent and in your reports." },
];

export default function AboutTimeline() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...el.querySelectorAll<HTMLElement>(".at-item")];
    if (reduce || !("IntersectionObserver" in window)) { el.style.setProperty("--draw", "1"); items.forEach((i) => i.classList.add("is-in")); return; }
    el.classList.add("is-armed");
    // the spine follows the reading line (60% down the screen)
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = el.querySelector(".at-list")!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      el.style.setProperty("--draw", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -35% 0px" });
    items.forEach((i) => io.observe(i));
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <section ref={root} className="at" aria-labelledby="at-h" data-own>
      <p className="at-kicker">Our Story</p>
      <h2 id="at-h">The Story Of Every Request</h2>
      <p className="at-intro">Teams connect products, receive requests, route them to the right team, and track every resolution to a customer rating.</p>
      <div className="at-list">
        <span className="at-spine" aria-hidden="true"><span /></span>
        <ol>
        {STORY.map((s, i) => (
          <li key={s.title} className={`at-item ${i % 2 ? "is-right" : "is-left"}`}>
            <span className="at-dot" aria-hidden="true">{i + 1}</span>
            <div className="at-card" data-n={String(i + 1).padStart(2, "0")}>
              <p className="at-step">{String(i + 1).padStart(2, "0")} · {s.kicker}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
