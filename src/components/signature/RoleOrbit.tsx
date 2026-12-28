"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PAGES } from "@/content/pages";
import Icon from "../Icon";
import "./lux3d.css";

/*
 * Teams & roles hub, "orbital hierarchy ring": the four role badges float on a gentle elliptical orbit around the
 * Frubia workspace core. Hovering a role pauses the orbit and brings it into focus; clicking or keyboard focus turns
 * the ring until that role is at the front. The chosen role scales up and the others soften with a slight
 * depth-of-field blur; its details and page link show below. (Hover does not turn the ring: that would slide the
 * badge away from the pointer and pick the next one.)
 * Positions are written per frame by one requestAnimationFrame loop, only while the ring is on screen.
 */
const ROLES = [
  { k: "manager", name: "Managers", text: "Oversee every team's requests and see where work is waiting.", icon: "users", page: "roles/manager" },
  { k: "leader", name: "Team Leaders", text: "Lead a team and the work it owns, and step in before an SLA slips.", icon: "flow", page: "roles/team-leader" },
  { k: "member", name: "Team Members", text: "Own tickets and chats from first reply to resolution, with the SLA clock in view.", icon: "chat", page: "roles/team-member" },
  { k: "eng", name: "Engineering", text: "Receive escalated tickets with their full context, so fixes start straight away.", icon: "code", page: "roles/engineering" },
];
const href = (key: string) => `/${PAGES.find((p) => p.key === key)?.slug ?? "teams-and-roles"}`;
const FRONT = Math.PI / 2;

export default function RoleOrbit() {
  const root = useRef<HTMLElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const target = useRef<number | null>(null);
  const paused = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stage = el.querySelector<HTMLElement>(".ro-stage")!;
    const badges = [...el.querySelectorAll<HTMLElement>(".ro-badge")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let base = FRONT - 0.5, raf = 0, last = 0, visible = false;

    const place = () => {
      const w = stage.clientWidth;
      const rx = Math.min(340, w * 0.38, (w - 124) / 2), ry = Math.min(130, stage.clientHeight * 0.27);
      badges.forEach((b, i) => {
        const a = base + (i * Math.PI * 2) / badges.length;
        const z = Math.sin(a);                      // -1 back … 1 front
        const x = Math.cos(a) * rx, y = z * ry;           // the back of the ring sits higher
        const s = 0.74 + 0.26 * ((z + 1) / 2);
        b.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${(z * 120).toFixed(1)}px) scale(${s.toFixed(3)})`;
        b.style.zIndex = String(Math.round((z + 1) * 50));
        b.style.setProperty("--depth", ((1 - z) / 2).toFixed(3));
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const t = target.current;
      if (t === null) { if (!paused.current) base += dt * 0.16; }   // a slow idle drift
      else {
        // turn the short way round to the angle that puts the chosen role at the front
        const goal = FRONT - (t * Math.PI * 2) / badges.length;
        let d = (goal - base) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        base += d * Math.min(1, dt * 6);
      }
      place();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    place();
    if (reduce) {
      base = FRONT;
      place();
      el.dataset.still = "1";
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(stage);
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    // reduced motion jumps straight to the chosen role
    const jump = () => { if (reduce && target.current !== null) { base = FRONT - (target.current * Math.PI * 2) / badges.length; place(); } };
    el.addEventListener("ro-jump", jump);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("ro-jump", jump); };
  }, []);

  const choose = (i: number) => {
    target.current = i;
    setSel(i);
    root.current?.dispatchEvent(new Event("ro-jump"));
  };
  const peek = (i: number | null) => { paused.current = i !== null; setHover(i); };
  const shown = hover ?? sel;
  const role = shown === null ? null : ROLES[shown];

  return (
    <section ref={root} className="ro" aria-labelledby="ro-h" data-own data-sel={shown ?? undefined}>
      <p className="ro-kicker">Orbital Hierarchy</p>
      <h2 id="ro-h">Every Role Around One Workspace</h2>
      <p className="ro-intro">Requests flow from Manager to Team Leader to Member, and escalations reach Engineering with full context. Choose a role to bring it forward.</p>
      <div className="ro-stage">
        <span className="ro-ring" aria-hidden="true" />
        <span className="ro-ring is-inner" aria-hidden="true" />
        <div className="ro-core" aria-hidden="true"><span className="ro-core-glow" /><b>Frubia</b><small>Workspace</small></div>
        {ROLES.map((r, i) => (
          <button key={r.k} type="button" className={`ro-badge ${shown === i ? "is-sel" : ""}`} aria-pressed={sel === i}
            onPointerEnter={() => peek(i)} onPointerLeave={() => peek(null)} onFocus={() => choose(i)} onClick={() => choose(i)}>
            <span className="ro-ic"><Icon name={r.icon} className="h-5 w-5" /></span>
            <b>{r.name}</b>
          </button>
        ))}
      </div>
      <div className="ro-detail" aria-live="polite">
        {role ? (
          <>
            <p><b>{role.name}</b> {role.text}</p>
            <Link href={href(role.page)} className="ro-link">Explore {role.name}<Icon name="arrow" className="h-4 w-4" /></Link>
          </>
        ) : <p className="ro-hint">Select a role to bring it to the front.</p>}
      </div>
    </section>
  );
}
