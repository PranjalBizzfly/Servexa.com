// Frubia illustrations: inline SVG in the blue/slate brand palette. Colours come from art.css variables, so every
// drawing follows light and dark mode; viewBoxes fix the aspect ratio, so nothing shifts while the page loads.
// They show only what the site already says (stage and step names), never figures or claims.
import type { ReactNode } from "react";
import "./art.css";

/* small 24-unit glyphs, drawn with a stroke */
const G = {
  inbox: "M4 13h4l2 3h4l2-3h4M4 13l2-7h12l2 7v6H4v-6Z",
  route: "M5 6a2 2 0 1 0 0 .01M19 18a2 2 0 1 0 0 .01M7 6h6a4 4 0 0 1 0 8h-2a4 4 0 0 0 0 8",
  chat: "M4 5h16v11H9l-5 4V5Z",
  check: "M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3ZM9 12l2 2 4-4",
};
const Glyph = ({ d, x, y, s = 1 }: { d: string; x: number; y: number; s?: number }) => (
  <path d={d} transform={`translate(${x} ${y}) scale(${s})`} fill="none" className="s-surface" strokeWidth={1.9 / s} strokeLinecap="round" strokeLinejoin="round" />
);

/* ---------- How It Works: Intake → Route → Resolve → Quality check, on raised isometric tiles ---------- */
const STAGES = [
  { label: "Intake", glyph: G.inbox },
  { label: "Route", glyph: G.route },
  { label: "Resolve", glyph: G.chat },
  { label: "Quality check", glyph: G.check },
];

export function FlowArt() {
  const cx = (i: number) => 120 + i * 240;
  return (
    <figure className="art art-flow art-reveal">
      <svg viewBox="0 0 960 270" role="img" aria-labelledby="art-flow-t">
        <title id="art-flow-t">A request moves along one line: intake, route, resolve, quality check.</title>
        <defs>
          <linearGradient id="art-flow-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="stop-a" /><stop offset="1" className="stop-b" /></linearGradient>
        </defs>
        {/* conveyor between the tiles */}
        <path d={`M${cx(0)} 150 H${cx(3)}`} className="s-line" strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d={`M${cx(0)} 150 H${cx(3)}`} className="s-blue art-dash" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {STAGES.map((s, i) => {
          const x = cx(i);
          return (
            <g key={s.label}>
              {/* tile: top face and two sides */}
              <path d={`M${x - 86} 150 L${x} 194 L${x} 212 L${x - 86} 168 Z`} className="f-side" />
              <path d={`M${x + 86} 150 L${x} 194 L${x} 212 L${x + 86} 168 Z`} className="f-side-2" />
              <path d={`M${x - 86} 150 L${x} 106 L${x + 86} 150 L${x} 194 Z`} className="f-panel s-line" strokeWidth="1.5" />
              <path d={`M${x - 46} 150 L${x} 127 L${x + 46} 150 L${x} 173 Z`} className="f-ice art-pulse" style={{ animationDelay: `${i * 0.6}s` }} />
              {/* floating badge with the stage glyph */}
              <g className={`art-float d${i}`}>
                <ellipse cx={x} cy="150" rx="22" ry="8" className="f-blue" opacity=".18" />
                <circle cx={x} cy="88" r="28" fill="url(#art-flow-g)" />
                <circle cx={x} cy="88" r="28" fill="none" className="s-surface" strokeWidth="3" opacity=".6" />
                <Glyph d={s.glyph} x={x - 12} y={76} />
              </g>
              <text x={x} y="244" textAnchor="middle" fontSize="17" fontWeight="800" className="f-ink">{s.label}</text>
              <text x={x} y="263" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" className="f-slate">{`0${i + 1}`}</text>
            </g>
          );
        })}
        {/* a ticket riding the line */}
        <g className="art-travel" style={{ "--travel": "720px" } as React.CSSProperties}>
          <rect x={cx(0) - 20} y="128" width="40" height="26" rx="6" className="f-surface s-blue" strokeWidth="2" />
          <rect x={cx(0) - 13} y="135" width="18" height="3.5" rx="1.75" className="f-blue" />
          <rect x={cx(0) - 13} y="143" width="26" height="3.5" rx="1.75" className="f-slate-2" />
        </g>
      </svg>
    </figure>
  );
}

/* ---------- Four steps: one spot illustration per step ---------- */
const Frame = ({ children, label }: { children: ReactNode; label: string }) => (
  <span className="art art-reveal" style={{ display: "block" }}>
  <span className="fl-step-art art-hover">
    <svg viewBox="0 0 200 150" role="img" aria-label={label}>
      <defs><linearGradient id="art-step-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="stop-a" /><stop offset="1" className="stop-b" /></linearGradient></defs>
      <rect x="0" y="0" width="200" height="150" className="f-panel" />
      <circle cx="100" cy="75" r="58" className="f-ice" opacity=".7" />
      {children}
    </svg>
  </span>
  </span>
);

/** Connect your products: a product window plugged into Frubia with its API key. */
function ArtConnect() {
  return (
    <Frame label="A product connected to Frubia with an API key">
      <g className="art-float">
        <rect x="22" y="44" width="62" height="54" rx="9" className="f-surface s-line" strokeWidth="1.5" />
        <circle cx="32" cy="53" r="2.5" className="f-slate-2" /><circle cx="40" cy="53" r="2.5" className="f-slate-2" />
        <rect x="31" y="66" width="44" height="6" rx="3" className="f-sky" /><rect x="31" y="78" width="30" height="6" rx="3" className="f-line" />
      </g>
      <path d="M84 71 H118" className="s-blue art-dash" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g className="art-float d2">
        <rect x="118" y="40" width="62" height="62" rx="14" fill="url(#art-step-g)" />
        <circle cx="140" cy="71" r="8" fill="none" className="s-surface" strokeWidth="3" />
        <path d="M148 71h18M160 71v7M166 71v5" fill="none" className="s-surface" strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect x="66" y="112" width="68" height="16" rx="8" className="f-surface s-line" strokeWidth="1.2" />
      <text x="100" y="124" textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1" className="f-blue">API KEY</text>
    </Frame>
  );
}

/** Receive requests: tickets dropping into one inbox. */
function ArtReceive() {
  return (
    <Frame label="Tickets and feature ideas arriving in one inbox">
      {[0, 1, 2].map((i) => (
        <g key={i} className={`art-float d${i}`}>
          <rect x={52 + i * 36} y={26 + (i % 2) * 10} width="30" height="22" rx="5" className={i === 1 ? "f-blue" : "f-surface s-line"} strokeWidth="1.2" />
          <rect x={57 + i * 36} y={33 + (i % 2) * 10} width="14" height="3" rx="1.5" className={i === 1 ? "f-surface" : "f-sky"} />
          <rect x={57 + i * 36} y={39 + (i % 2) * 10} width="20" height="3" rx="1.5" className={i === 1 ? "f-sky" : "f-line"} />
        </g>
      ))}
      <path d="M40 84 L58 70 H142 L160 84 V118 a8 8 0 0 1 -8 8 H48 a8 8 0 0 1 -8 -8 Z" className="f-surface s-line" strokeWidth="1.5" />
      <path d="M40 84 H76 L84 96 H116 L124 84 H160" fill="none" className="s-blue" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="152" cy="70" r="11" className="f-blue" /><text x="152" y="74" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">+</text>
    </Frame>
  );
}

function Person({ x, y, r, on }: { x: number; y: number; r: number; on?: boolean }) {
  const head = on ? { fill: "#fff" } : undefined;
  return (
    <g>
      <circle cx={x} cy={y} r={r} className={on ? "f-blue" : "f-surface s-line"} strokeWidth="1.5" />
      <circle cx={x} cy={y - r * 0.22} r={r * 0.3} className={on ? undefined : "f-slate-2"} style={head} />
      <path d={`M${x - r * 0.5} ${y + r * 0.55} a${r * 0.5} ${r * 0.42} 0 0 1 ${r} 0`} className={on ? undefined : "f-slate-2"} style={head} />
    </g>
  );
}

/** Route to the right team: Manager to Team Leader to Member. */
function ArtRoute() {
  return (
    <Frame label="A request routed from manager to team leader to member">
      <path d="M100 46 V68 M100 68 C100 80 60 76 56 96 M100 68 V96 M100 68 C100 80 140 76 144 96" fill="none" className="s-line" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 46 V68 M100 68 V96" fill="none" className="s-blue art-dash" strokeWidth="3" strokeLinecap="round" />
      <g className="art-float"><Person x={100} y={34} r={16} on /></g>
      <Person x={56} y={108} r={14} />
      <g className="art-float d2"><Person x={100} y={108} r={15} on /></g>
      <Person x={144} y={108} r={14} />
    </Frame>
  );
}

/** Track to resolution: a status line ending in a check, with a rating. */
function ArtTrack() {
  return (
    <Frame label="A request tracked through each status to resolution">
      <rect x="26" y="34" width="148" height="84" rx="12" className="f-surface s-line" strokeWidth="1.5" />
      <path d="M48 76 H152" className="s-line" strokeWidth="5" strokeLinecap="round" />
      <path d="M48 76 H124" className="s-blue" strokeWidth="5" strokeLinecap="round" />
      {[48, 86, 124].map((x) => <circle key={x} cx={x} cy="76" r="7" className="f-blue" />)}
      <g className="art-float">
        <circle cx="152" cy="76" r="13" className="f-ok" />
        <path d="M146 76l4 4 8-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <rect x="40" y="48" width="46" height="6" rx="3" className="f-sky" />
      <g transform="translate(58 96)">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${i * 17} 0) scale(.55)`} d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" className="f-warm" />)}
      </g>
    </Frame>
  );
}

const STEP_ART = [<ArtConnect key="c" />, <ArtReceive key="r" />, <ArtRoute key="o" />, <ArtTrack key="t" />];

/** Illustrations for a content section, chosen by its heading. */
export function sectionArt(h2: string): { top?: ReactNode; steps?: ReactNode[] } {
  const h = h2.toLowerCase();
  if (h.startsWith("four steps")) return { steps: STEP_ART };
  if (h.startsWith("inside the line")) return { top: <FlowArt /> };
  return {};
}

/* ---------- Teams & roles: one avatar per role ---------- */
const ROLE = {
  manager: { a: "#0a3a75", b: "#1677e8", badge: "M7 15l2-6 3 4 3-4 2 6H7Z", name: "Manager" },
  "team-leader": { a: "#125cb5", b: "#60a5fa", badge: "M8 17V7m0 0h7l-1.5 2.5L15 12H8", name: "Team leader" },
  "team-member": { a: "#1d6fd6", b: "#8cc2ff", badge: "M8 12l3 3 5-6", name: "Team member" },
  engineering: { a: "#334155", b: "#64748b", badge: "M10 9l-3 3 3 3M14 9l3 3-3 3", name: "Engineering" },
} as const;

export function RoleArt({ slug }: { slug: string }) {
  // "teams-and-roles/managers" or "roles/manager" -> "manager"
  const key = (slug.split("/").pop() ?? "").replace(/s$/, "");
  const r = ROLE[key as keyof typeof ROLE];
  if (!r) return null;
  const id = `role-${key}`;
  return (
    <span className="art art-hover" style={{ display: "block", borderRadius: 18 }}>
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={r.b} /><stop offset="1" stopColor={r.a} /></linearGradient></defs>
        <rect width="56" height="56" rx="18" fill={`url(#${id})`} />
        <circle cx="26" cy="22" r="8.5" fill="#fff" opacity=".95" />
        <path d="M11 47c1.6-8.4 7.6-12.5 15-12.5S39.4 38.6 41 47" fill="#fff" opacity=".9" />
        <circle cx="42" cy="40" r="10" className="f-surface" />
        <circle cx="42" cy="40" r="10" fill="none" stroke={r.a} strokeWidth="2" />
        <path d={r.badge} transform="translate(30 28)" fill="none" stroke={r.a} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* ---------- Offers ---------- */
/** Promotional tag for the offer popup. */
export function OfferArt() {
  return (
    <span className="art of-art" aria-hidden="true">
      <svg viewBox="0 0 92 70">
        <defs><linearGradient id="of-tag-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4693f1" /><stop offset=".6" stopColor="#4291f1" /><stop offset="1" stopColor="#2674d3" /></linearGradient></defs>
        <g className="art-float">
          <g transform="rotate(-12 46 36)">
            <path d="M22 16h42l14 20-14 20H22a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z" fill="url(#of-tag-g)" />
            <circle cx="64" cy="36" r="4" fill="#fff" />
            <text x="40" y="44" textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff">%</text>
          </g>
        </g>
        <path d="M10 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" className="f-warm art-pulse" />
        <path d="M84 52l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5Z" className="f-warm art-pulse" style={{ animationDelay: "1.2s" }} />
      </svg>
    </span>
  );
}

/** Empty state: an empty tag shelf with a calendar. */
export function EmptyOffersArt() {
  return (
    <span className="art art-empty art-reveal" aria-hidden="true">
      <svg viewBox="0 0 120 96">
        <circle cx="60" cy="50" r="40" className="f-ice" />
        <g className="art-float">
          <rect x="28" y="26" width="52" height="46" rx="9" className="f-surface s-line" strokeWidth="1.5" />
          <rect x="28" y="26" width="52" height="13" rx="9" className="f-blue" />
          <rect x="28" y="33" width="52" height="6" className="f-blue" />
          <path d="M40 22v9M68 22v9" className="s-slate" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={37 + c * 13} y={46 + r * 11} width="8" height="6" rx="2" className="f-line" />))}
        </g>
        <g className="art-float d2" transform="rotate(14 88 66)">
          <path d="M76 56h18l7 9-7 9H76a3 3 0 0 1-3-3V59a3 3 0 0 1 3-3Z" fill="none" className="s-slate" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="93" cy="65" r="2" className="f-slate-2" />
        </g>
      </svg>
    </span>
  );
}
