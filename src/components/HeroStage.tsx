"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import HeroFlow from "./HeroFlow";

/*
 * The right side of the home hero: an isometric circuit board. Glass tiles lie on it (incoming tickets on the left,
 * the Frubia Core Engine on a pedestal in the middle, team tiles on the right, chart tiles and a "Click to Route"
 * pad), joined by glowing circuit traces. Status pills float above. Everything is sample content and says so.
 *
 * Interaction (decorative, pointer only; the hero text describes the scene for screen readers):
 * - The board floats; on wide screens with a mouse it tilts toward the pointer and can be dragged to orbit a little,
 *   springing back on release. Tiles lift when hovered.
 * - Hovering or clicking a ticket tile, or clicking the pad, sends a pulse along the traces through the engine to a
 *   team tile, which lights up and shows a status pill.
 * Under reduced motion nothing floats, tilts, orbits or flows; routing still shows the pill, without the pulse.
 *
 * Board coordinates are pixels on a 480 x 480 board; tiles are flat on it, pills stand upright above it.
 */

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

const BOARD = 480;
const HUB: Box = { x: 195, y: 195, w: 90, h: 90 };
const TICKETS = [
  { id: "#402", sub: "API error", x: 24, y: 34, w: 146, h: 44, team: 3 },
  { id: "#381", sub: "Login issue", x: 24, y: 90, w: 146, h: 44, team: 1 },
  { id: "#294", sub: "Export delay", x: 24, y: 146, w: 146, h: 44, team: 2 },
];
const TEAMS = [
  { name: "Managers", sub: "Approvals & escalations", people: ["AM", "JR"], x: 322, y: 146, w: 152, h: 50 },
  { name: "Team Leaders", sub: "Assign & balance load", people: ["SK", "LP"], x: 322, y: 208, w: 152, h: 50 },
  { name: "Support Agents", sub: "First response", people: ["RS", "MT"], x: 322, y: 270, w: 152, h: 50 },
  { name: "Engineering", sub: "Bugs & API issues", people: ["TV", "OB"], x: 322, y: 332, w: 152, h: 50 },
];
const NOTICE: Box = { x: 206, y: 36, w: 128, h: 40 };
const BARS: Box = { x: 352, y: 34, w: 120, h: 86 };
const LINE: Box = { x: 30, y: 262, w: 112, h: 78 };
const SPARK: Box = { x: 262, y: 404, w: 92, h: 48 };
const PAD: Box = { x: 112, y: 352, w: 112, h: 92 };
const STATUS = ["+1 Resolved", "Ticket Resolved", "SLA: 100% Met"];

// Orthogonal circuit path through the given corners, with rounded bends.
function trace(pts: Pt[], r = 10) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const k = (p: Pt, q: Pt) => { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return Math.min(r, l / 2) / l; };
    const t1 = k(b, a), t2 = k(b, c);
    d += ` L${b.x + (a.x - b.x) * t1} ${b.y + (a.y - b.y) * t1} Q${b.x} ${b.y} ${b.x + (c.x - b.x) * t2} ${b.y + (c.y - b.y) * t2}`;
  }
  const z = pts[pts.length - 1];
  return `${d} L${z.x} ${z.y}`;
}
const mid = (b: Box) => b.y + b.h / 2;
const inPath = (i: number) => { const t = TICKETS[i]; return trace([{ x: t.x + t.w, y: mid(t) }, { x: 182 - i * 4, y: mid(t) }, { x: 182 - i * 4, y: 228 + i * 12 }, { x: HUB.x, y: 228 + i * 12 }]); };
const outPath = (j: number) => { const t = TEAMS[j]; const sy = 214 + j * 18; return trace([{ x: HUB.x + HUB.w, y: sy }, { x: 298 + j * 5, y: sy }, { x: 298 + j * 5, y: mid(t) }, { x: t.x, y: mid(t) }]); };
const STREAMS = TICKETS.map((t) => `M-70 ${mid(t)} L${t.x} ${mid(t)}`);
const EXTRA = [
  trace([{ x: 240, y: HUB.y }, { x: 240, y: NOTICE.y + NOTICE.h }]),
  trace([{ x: 270, y: HUB.y }, { x: 270, y: 100 }, { x: BARS.x, y: 100 }]),
  trace([{ x: HUB.x, y: 270 }, { x: 160, y: 270 }, { x: 160, y: 300 }, { x: LINE.x + LINE.w, y: 300 }]),
  trace([{ x: 230, y: HUB.y + HUB.h }, { x: 230, y: 320 }, { x: 168, y: 320 }, { x: 168, y: PAD.y }]),
  trace([{ x: 262, y: HUB.y + HUB.h }, { x: 262, y: 380 }, { x: 308, y: 380 }, { x: 308, y: SPARK.y }]),
];

const at = (b: Box | Pt, extra?: Record<string, string | number>) =>
  ({ "--x": `${b.x}px`, "--y": `${b.y}px`, ...("w" in b ? { "--w": `${b.w}px`, "--h": `${b.h}px` } : {}), ...extra }) as CSSProperties;

export default function HeroStage() {
  const fit = useRef<HTMLDivElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const pulse = useRef<SVGCircleElement>(null);
  const [pills, setPills] = useState<{ team: number; text: string; key: number }[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const busy = useRef(false);
  const count = useRef(0);
  const padTurn = useRef(0);

  // Scale the fixed-size scene to its column.
  useEffect(() => {
    const el = fit.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--hx-s", String(Math.min(1.12, e.contentRect.width / 580))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pointer tilt and drag-to-orbit with spring-back (wide screens with a mouse, motion allowed).
  useEffect(() => {
    const area = fit.current, rig = orbit.current;
    if (!area || !rig) return;
    const ok = matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let drag: { id: number; x: number; y: number } | null = null;
    const set = (rx: number, ry: number) => { rig.style.setProperty("--hx-rx", `${rx.toFixed(2)}deg`); rig.style.setProperty("--hx-ry", `${ry.toFixed(2)}deg`); };
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    const move = (e: PointerEvent) => {
      if (!ok.matches) return;
      if (drag) {
        if (e.pointerId === drag.id) set(clamp(-(e.clientY - drag.y) * 0.15, 16), clamp((e.clientX - drag.x) * 0.25, 28));
        return;
      }
      const r = area.getBoundingClientRect();
      set(-((e.clientY - r.top) / r.height - 0.5) * 8, ((e.clientX - r.left) / r.width - 0.5) * 12);
    };
    const down = (e: PointerEvent) => {
      if (!ok.matches || e.button !== 0 || (e.target as Element).closest("button")) return;
      e.preventDefault();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      area.setPointerCapture(e.pointerId);
      rig.classList.add("is-drag");
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      rig.classList.remove("is-drag");
      set(0, 0); // the transition springs it back
    };
    const leave = () => { if (!drag) set(0, 0); };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", up);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  // Route one ticket: a pulse runs ticket → engine → team, then the team shows a status pill.
  const route = (ticket: number, team: number) => {
    if (busy.current) return;
    busy.current = true;
    setActive(team);
    setHot(ticket);
    const done = () => {
      const text = STATUS[count.current++ % STATUS.length];
      setPills((p) => [...p.filter((x) => x.team !== team), { team, text, key: Date.now() }]);
      setTimeout(() => { setActive(null); setHot(null); }, 700);
      busy.current = false;
    };
    const dot = pulse.current;
    if (!dot || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const ns = "http://www.w3.org/2000/svg";
    const a = document.createElementNS(ns, "path"); a.setAttribute("d", inPath(ticket));
    const b = document.createElementNS(ns, "path"); b.setAttribute("d", outPath(team));
    const la = a.getTotalLength(), lb = b.getTotalLength(), total = la + lb, ms = 1200;
    let t0 = -1; // the first frame sets the start time
    dot.style.opacity = "1";
    const step = (now: number) => {
      if (t0 < 0) t0 = now;
      const k = Math.min(1, (now - t0) / ms), d = (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2) * total;
      const p = d <= la ? a.getPointAtLength(d) : b.getPointAtLength(d - la);
      dot.setAttribute("cx", p.x.toFixed(1)); dot.setAttribute("cy", p.y.toFixed(1));
      if (k < 1) requestAnimationFrame(step);
      else { dot.style.opacity = "0"; done(); }
    };
    requestAnimationFrame(step);
  };

  return (
    <div ref={fit} className="hx" aria-hidden="true">
      <HeroFlow />
      <div className="hx-scene">
        <div ref={orbit} className="hx-orbit">
          <div className="hx-float">
            <div className="hx-board">
              <div className="hx-grid" />

              <svg className="hx-paths" viewBox={`0 0 ${BOARD} ${BOARD}`}>
                {STREAMS.map((d, i) => <path key={`s${i}`} className="hx-stream" d={d} style={{ animationDelay: `${i * -0.5}s` }} />)}
                {EXTRA.map((d, i) => <path key={`e${i}`} className="hx-trace is-thin" d={d} />)}
                {TICKETS.map((_, i) => <path key={`q${i}`} className={`hx-trace${hot === i ? " is-on" : ""}`} d={inPath(i)} />)}
                {TEAMS.map((_, j) => <path key={`t${j}`} className={`hx-trace${active === j ? " is-on" : ""}`} d={outPath(j)} />)}
                {EXTRA.map((d, i) => <path key={`ef${i}`} className="hx-flow is-thin" d={d} style={{ animationDelay: `${i * -0.3}s` }} />)}
                {TICKETS.map((_, i) => <path key={`qf${i}`} className="hx-flow" d={inPath(i)} style={{ animationDelay: `${i * -0.4}s` }} />)}
                {TEAMS.map((_, j) => <path key={`tf${j}`} className="hx-flow is-out" d={outPath(j)} style={{ animationDelay: `${j * -0.35}s` }} />)}
                <circle ref={pulse} className="hx-pulse" cx={HUB.x + HUB.w / 2} cy={HUB.y + HUB.h / 2} r="7" />
              </svg>

              {/* incoming ticket tiles */}
              {TICKETS.map((t, i) => (
                <button key={t.id} type="button" tabIndex={-1} className={`hx-tile hx-ticket${hot === i ? " is-on" : ""}`} style={at(t, { "--i": i })}
                  onMouseEnter={() => route(i, t.team)} onClick={() => route(i, t.team)}>
                  <span className="hx-face"><span className="hx-ic hx-ic-ticket" /><span className="hx-txt"><b>Ticket {t.id}</b><small>{t.sub}</small></span></span>
                </button>
              ))}

              {/* Frubia Core Engine on its pedestal */}
              <div className="hx-tile hx-hub" style={at(HUB)}><span className="hx-face"><span className="hx-hub-ring" /><span className="hx-hub-name">Frubia<br />Core Engine</span></span></div>

              {/* team tiles */}
              {TEAMS.map((t, j) => (
                <div key={t.name} className={`hx-tile hx-team${active === j ? " is-on" : ""}`} style={at(t, { "--i": j })}>
                  <span className="hx-face">
                    <span className="hx-avatars">{t.people.map((p) => <i key={p}>{p}</i>)}</span>
                    <span className="hx-txt"><b>{t.name}</b><small>{t.sub}</small></span>
                  </span>
                </div>
              ))}

              {/* small tiles: notice, charts, pad */}
              <div className="hx-tile hx-notice" style={at(NOTICE)}><span className="hx-face"><span className="hx-ic hx-ic-check" /><b>Ticket Resolved</b></span></div>
              <div className="hx-tile hx-chart" style={at(BARS)}><span className="hx-face"><b>Tickets By Team</b><span className="hx-bars">{[46, 70, 88, 58, 76].map((h, i) => <i key={i} style={{ height: `${h}%`, "--i": i } as CSSProperties} />)}</span></span></div>
              <div className="hx-tile hx-chart" style={at(LINE)}><span className="hx-face"><b>Resolution Trend</b><svg viewBox="0 0 120 40"><path className="hx-line" d="M2 34 L20 28 L38 30 L56 18 L74 22 L92 10 L118 6" /></svg></span></div>
              <div className="hx-tile hx-chart hx-spark" style={at(SPARK)}><span className="hx-face"><svg viewBox="0 0 120 40"><path className="hx-line" d="M2 30 L16 22 L30 26 L44 12 L58 20 L72 8 L86 18 L100 10 L118 14" /></svg></span></div>
              <button type="button" tabIndex={-1} className="hx-tile hx-pad" style={at(PAD)}
                onClick={() => { const n = padTurn.current++; route(n % 3, [3, 1, 2, 0][n % 4]); }}>
                <span className="hx-face"><span className="hx-pad-ring" /><span className="hx-txt"><small>Interactive Hover</small><b>Click to Route</b></span></span>
              </button>

              {/* upright: the crystal, the cursor over the pad, and status pills */}
              <div className="hx-up hx-gem-up" style={at({ x: HUB.x + HUB.w / 2, y: HUB.y + HUB.h / 2 })}>
                <svg viewBox="0 0 60 76" className="hx-gem">
                  <polygon points="30,2 56,24 30,74 4,24" className="hx-gem-a" />
                  <polygon points="30,2 56,24 30,30" className="hx-gem-b" />
                  <polygon points="30,2 30,30 4,24" className="hx-gem-c" />
                  <polygon points="4,24 30,30 30,74" className="hx-gem-d" />
                </svg>
              </div>
              <div className="hx-up hx-cursor-up" style={at({ x: PAD.x + PAD.w / 2 + 14, y: PAD.y + PAD.h / 2 + 10 })}>
                <svg viewBox="0 0 24 24" className="hx-cursor"><path d="M5 3l14 8-6 1.6L10 19z" /></svg>
              </div>
              <div className="hx-up" style={at({ x: NOTICE.x + NOTICE.w / 2, y: NOTICE.y + 4 })}><span className="hx-tag">+1 Resolved</span></div>
              <div className="hx-up" style={at({ x: SPARK.x + SPARK.w / 2, y: SPARK.y + SPARK.h + 34 })}><span className="hx-tag is-2">SLA: 100% Met</span></div>
              {TEAMS.map((t, j) => (
                <div key={t.name} className="hx-up hx-pill-up" style={at({ x: t.x + t.w / 2, y: t.y + t.h / 2 })}>
                  {pills.filter((p) => p.team === j).map((p) => <span key={p.key} className="hx-pill">{p.text}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <span className="hx-sample">Sample data</span>
    </div>
  );
}
