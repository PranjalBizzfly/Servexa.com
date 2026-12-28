"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { PAGES } from "@/content/pages";
import Icon from "../Icon";
import "./lux3d.css";

/*
 * Platform page, "exploded architecture stack": four glass layers stacked in isometric 3D space. As the section
 * scrolls up the screen the flat stack opens out vertically (exploded view), and glowing data connectors run
 * between the layers. Hovering the stage or a layer in the legend opens it fully and lights that layer.
 * The four layers are existing Frubia modules, each linked to its feature page.
 */
const LAYERS = [
  { k: "chat", name: "In-App Chat Layer", text: "Customers chat and raise requests from inside your product.", icon: "chat", page: "features/live-chat" },
  { k: "route", name: "Smart Routing Engine", text: "Each request is assigned to an available person with capacity.", icon: "route", page: "features/smart-assignment" },
  { k: "sla", name: "SLA Management", text: "Response and resolution timers run on every ticket.", icon: "clock", page: "features/sla-management" },
  { k: "core", name: "Analytics Core", text: "Ratings, SLA results and volumes roll up into reports.", icon: "chart", page: "features/reports-analytics" },
];
const href = (key: string) => `/${PAGES.find((p) => p.key === key)?.slug ?? "features"}`;

export default function PlatformStack() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--open", "1"); return; }
    let raf = 0;
    // 0 while the stage is low on the screen, 1 once it reaches the upper third
    const measure = () => {
      raf = 0;
      const r = el.querySelector(".ps-scene")!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (innerHeight * 0.55)));
      el.style.setProperty("--open", p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="ps" aria-labelledby="ps-h" data-own>
      <p className="ps-kicker">Exploded Architecture</p>
      <h2 id="ps-h">Four Layers, One Tracked Request</h2>
      <p className="ps-intro">A request enters through chat, is routed, runs on SLA timers and lands in your reports. Every layer works on the same request, so nothing is copied between tools.</p>
      <div className="ps-body">
        <div className="ps-scene" aria-hidden="true">
          <div className="ps-iso">
            {LAYERS.map((l, i) => (
              <div key={l.k} className="ps-plate" data-k={l.k} style={{ "--i": LAYERS.length - 1 - i } as React.CSSProperties}>
                <span className="ps-face"><Icon name={l.icon} className="h-6 w-6" /><b>{l.name}</b></span>
                {i < LAYERS.length - 1 && [0, 1, 2].map((w) => <span key={w} className={`ps-wire w${w}`} />)}
              </div>
            ))}
          </div>
        </div>
        <ol className="ps-legend">
          {LAYERS.map((l, i) => (
            <li key={l.k}>
              <Link href={href(l.page)} className="ps-item" data-k={l.k}>
                <span className="ps-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="ps-ic"><Icon name={l.icon} className="h-5 w-5" /></span>
                <span><b>{l.name}</b><small>{l.text}</small></span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
