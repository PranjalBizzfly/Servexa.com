"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import "./signature.css";

/*
 * Teams & roles hub, "collaboration and hierarchy": tickets route down the chain the role pages describe
 * ("Requests flow from Manager to Team Leader to Member") and escalations go on to Engineering ("escalated tickets
 * ... arrive with full context"). Role badges spring in (scale .8 → 1, bouncy) as the diagram arrives, each badge
 * pulses when a ticket reaches it, and teammate avatars drift in small orbits around the team badges.
 * One set of badges, two drawings: wide (760x380) and tall for phones (360x640).
 */
type Pt = [number, number];
type Role = { k: string; title: string; text: string; href?: string; wide: Pt; tall: Pt; crew?: string[] };
const ROLES: Role[] = [
  { k: "in", title: "New Request", text: "From any connected product", wide: [84, 190], tall: [180, 58] },
  { k: "manager", title: "Manager", text: "Oversees every team's requests", href: "/teams-and-roles/managers", wide: [272, 190], tall: [180, 196] },
  { k: "leader", title: "Team Leader", text: "Leads a team and the work it owns", href: "/teams-and-roles/team-leaders", wide: [462, 190], tall: [180, 336], crew: ["AM", "LW"] },
  { k: "member", title: "Team Member", text: "Owns tickets and chats, with the SLA clock", href: "/teams-and-roles/team-members", wide: [652, 100], tall: [92, 486], crew: ["PS", "JK", "RD"] },
  { k: "eng", title: "Engineering", text: "Gets escalations with full context", href: "/teams-and-roles/engineering", wide: [652, 290], tall: [268, 586] },
];
const PATHS = {
  wide: { main: "M84 190 L272 190 L462 190 C557 190 557 100 652 100", esc: "M652 100 L652 290" },
  tall: { main: "M180 58 L180 196 L180 336 C180 416 92 406 92 486", esc: "M92 486 C92 546 268 526 268 586" },
};

function Drawing({ v }: { v: "wide" | "tall" }) {
  const p = PATHS[v];
  return (
    <svg className={`rr-svg is-${v}`} viewBox={v === "wide" ? "0 0 760 380" : "0 0 360 640"} aria-hidden="true">
      <path id={`rr-${v}-main`} d={p.main} className="rr-line" />
      <path id={`rr-${v}-esc`} d={p.esc} className="rr-line is-esc" />
      {[0, 2].map((begin) => (
        <g key={begin} className="rr-token" opacity="0">
          <rect x="-12" y="-9" width="24" height="18" rx="5" /><path d="M-6 -2h12M-6 3h7" />
          <animateMotion dur="4s" begin={`${begin}s`} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.72;1" calcMode="linear"><mpath href={`#rr-${v}-main`} /></animateMotion>
          <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.04;.7;.76;1" dur="4s" begin={`${begin}s`} repeatCount="indefinite" />
        </g>
      ))}
      <g className="rr-token is-esc" opacity="0">
        <rect x="-12" y="-9" width="24" height="18" rx="5" /><path d="M-5 -3v4M-5 4v.5" />
        <animateMotion dur="4s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.72;.92;1" calcMode="linear"><mpath href={`#rr-${v}-esc`} /></animateMotion>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.71;.74;.9;.95;1" dur="4s" repeatCount="indefinite" />
      </g>
    </svg>
  );
}

export default function RoleRouting() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const svgs = el.querySelectorAll<SVGSVGElement>("svg");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { svgs.forEach((s) => { s.pauseAnimations(); s.setCurrentTime(1.5); }); el.classList.add("is-in"); return; }
    // start the tickets and the badge pulses on the same frame, so each pulse lands as a ticket arrives
    svgs.forEach((s) => s.setCurrentTime(0));
    el.classList.add("is-live", "is-armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="rr" aria-labelledby="rr-h" data-own>
      <p className="rr-kicker">Collaboration &amp; Hierarchy</p>
      <h2 id="rr-h">The Right Person Owns Every Request</h2>
      <p className="rr-intro">Requests flow from Manager to Team Leader to Member, so the right person owns each one. When a ticket needs a fix, it moves on to Engineering with its full context.</p>
      <div className="rr-stage">
        <Drawing v="wide" />
        <Drawing v="tall" />
        {ROLES.map((r, i) => {
          const style = { "--x": r.wide[0] / 7.6, "--y": r.wide[1] / 3.8, "--tx": r.tall[0] / 3.6, "--ty": r.tall[1] / 6.4, "--i": i } as React.CSSProperties;
          const body = (
            <>
              <b>{r.title}</b><small>{r.text}</small>
              {r.crew && <span className="rr-crew" aria-hidden="true">{r.crew.map((c, j) => <i key={c} style={{ "--j": j } as React.CSSProperties}>{c}</i>)}</span>}
            </>
          );
          return r.href
            ? <Link key={r.k} href={r.href} className="rr-badge" data-k={r.k} style={style}>{body}</Link>
            : <div key={r.k} className="rr-badge is-source" data-k={r.k} style={style}>{body}</div>;
        })}
      </div>
    </section>
  );
}
