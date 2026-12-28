"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Icon from "../Icon";
import "./signature.css";

/*
 * Platform page, "connected architecture": the four core modules around the Frubia workspace, joined by dashed
 * lines that flow, with data packets travelling along every link. Hover (or focus) a module to light up its links.
 * Two drawings share one set of nodes: wide (800x440) and tall for phones (360x600).
 */
type Node = { k: string; title: string; text: string; icon: string; href: string; wide: [number, number]; tall: [number, number] };
const CORE = { wide: [400, 220] as [number, number], tall: [180, 300] as [number, number] };
const NODES: Node[] = [
  { k: "ticket", title: "Ticket Workflow", text: "Every request becomes a tracked ticket with an owner.", icon: "ticket", href: "/features/ticket-workflow", wide: [130, 92], tall: [92, 92] },
  { k: "chat", title: "Live Chat", text: "Customers chat from inside your product.", icon: "chat", href: "/features/live-chat", wide: [670, 92], tall: [268, 92] },
  { k: "sla", title: "SLA Timers", text: "Response and resolution targets on every ticket.", icon: "clock", href: "/features/sla-management", wide: [670, 348], tall: [268, 508] },
  { k: "routing", title: "Smart Routing", text: "Assigned to an available agent with capacity.", icon: "route", href: "/features/smart-assignment", wide: [130, 348], tall: [92, 508] },
];
// the outer ring, in the order requests move: chat → ticket → routing → sla → chat
const RING: [string, string][] = [["chat", "ticket"], ["ticket", "routing"], ["routing", "sla"], ["sla", "chat"]];

const at = (k: string, v: "wide" | "tall") => (k === "core" ? CORE[v] : NODES.find((n) => n.k === k)![v]);
function curve(a: [number, number], b: [number, number], v: "wide" | "tall") {
  const [ax, ay] = a, [bx, by] = b;
  return v === "wide"
    ? `M${ax} ${ay} C${(ax + bx) / 2} ${ay}, ${(ax + bx) / 2} ${by}, ${bx} ${by}`
    : `M${ax} ${ay} C${ax} ${(ay + by) / 2}, ${bx} ${(ay + by) / 2}, ${bx} ${by}`;
}

function Drawing({ v }: { v: "wide" | "tall" }) {
  const box = v === "wide" ? "0 0 800 440" : "0 0 360 600";
  const links = [
    ...NODES.map((n, i) => ({ id: `${v}-s${i}`, d: curve(at(n.k, v), at("core", v), v), keys: [n.k], dur: 2.6 + i * 0.35, back: i % 2 === 1 })),
    ...RING.map(([a, b], i) => ({ id: `${v}-r${i}`, d: `M${at(a, v).join(" ")} L${at(b, v).join(" ")}`, keys: [a, b], dur: 3.4 + i * 0.3, back: false })),
  ];
  return (
    <svg className={`pf-svg is-${v}`} viewBox={box} aria-hidden="true">
      {links.map((l) => <path key={l.id} id={l.id} d={l.d} className={`pf-line ${l.keys.map((k) => `k-${k}`).join(" ")}`} />)}
      {links.map((l, i) => (
        <circle key={`p-${l.id}`} r="4.5" className={`pf-packet ${l.keys.map((k) => `k-${k}`).join(" ")}`}>
          <animateMotion dur={`${l.dur}s`} begin={`${(i * 0.45).toFixed(2)}s`} repeatCount="indefinite" keyPoints={l.back ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear"><mpath href={`#${l.id}`} /></animateMotion>
        </circle>
      ))}
    </svg>
  );
}

export default function PlatformFlow() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current?.querySelectorAll<SVGSVGElement>("svg").forEach((s) => { s.pauseAnimations(); s.setCurrentTime(1.3); });
  }, []);
  return (
    <section ref={root} className="pf" aria-labelledby="pf-h" data-own>
      <p className="pf-kicker">Connected Architecture</p>
      <h2 id="pf-h">One Workspace, Four Connected Modules</h2>
      <p className="pf-intro">Chats become tickets, tickets are routed, and SLA timers watch every one of them. Every module shares the same request, so nothing is copied between tools.</p>
      <div className="pf-stage">
        <Drawing v="wide" />
        <Drawing v="tall" />
        <div className="pf-core" style={{ "--x": CORE.wide[0] / 8, "--y": CORE.wide[1] / 4.4, "--tx": CORE.tall[0] / 3.6, "--ty": CORE.tall[1] / 6 } as React.CSSProperties}>
          <span className="pf-core-ring" aria-hidden="true" />
          <b>Frubia</b><small>One workspace</small>
        </div>
        {NODES.map((n) => (
          <Link key={n.k} href={n.href} className="pf-node" data-k={n.k} style={{ "--x": n.wide[0] / 8, "--y": n.wide[1] / 4.4, "--tx": n.tall[0] / 3.6, "--ty": n.tall[1] / 6 } as React.CSSProperties}>
            <span className="pf-ic"><Icon name={n.icon} className="h-5 w-5" /></span>
            <b>{n.title}</b>
            <small>{n.text}</small>
          </Link>
        ))}
      </div>
    </section>
  );
}
