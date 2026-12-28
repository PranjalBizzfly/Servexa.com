import type { CSSProperties } from "react";
import Icon from "../Icon";

/**
 * One-off showcase visuals. Each is used in exactly one place:
 *   UnifiedDashboard  home "See how support is performing"   (3D tilt float + glowing border sweep)
 *   IntakeArt         home "Connect every product you support" (data packets travelling the connections)
 *   RoutingArt        home "Keep requests moving, under control" (checks ticking in sequence)
 *   TeamArt           home "Built for every role in support"     (staggered scale-in, with the role cards)
 * Colours come from showcase.css variables, so every piece follows light and dark mode. Names and numbers are
 * sample data and say so; nothing here describes a real customer.
 */

/* ---------- Unified support dashboard: a tablet on a lit stage (HTML, so text stays sharp and the layout reflows) ---------- */
const NAV = [["layers", "Overview"], ["ticket", "Tickets"], ["chat", "Live Chat"], ["idea", "Feature Ideas"], ["route", "Routing"], ["clock", "SLA"], ["users", "Teams"], ["star", "Ratings"], ["chart", "Reports"]] as const;
const KPIS = [
  { icon: "ticket", l: "Tickets today", v: "248", n: "Across 4 products", c: "blue" },
  { icon: "check", l: "Resolved", v: "212", n: "Within SLA", c: "green" },
  { icon: "clock", l: "Waiting on SLA", v: "36", n: "3 due soon", c: "amber" },
];
const ROWS = [
  { id: "#1042", who: "Riya S.", issue: "Login issue", p: "Product 01", s: "Open", c: "open", team: "L1 Support" },
  { id: "#1041", who: "Marco D.", issue: "Payment failed", p: "Product 02", s: "In progress", c: "prog", team: "Billing" },
  { id: "#1039", who: "Ana P.", issue: "Slow export", p: "Product 01", s: "Waiting", c: "wait", team: "L2 Support" },
  { id: "#1038", who: "Tom K.", issue: "Bug report", p: "Product 03", s: "Resolved", c: "done", team: "Engineering" },
];
const SLA = [
  { l: "First response", v: "12 min left", w: 72, c: "ok" },
  { l: "Resolution", v: "3 h 10 min left", w: 46, c: "ok" },
  { l: "Escalation", v: "Due soon", w: 88, c: "warn" },
];
const RATINGS = [{ l: "Best", w: 68, c: "ok" }, { l: "Good", w: 24, c: "blue" }, { l: "Bad", w: 8, c: "bad" }];
const AGENTS = [{ i: "AK", n: "Aisha K.", r: 46, a: "Best" }, { i: "SP", n: "Sam P.", r: 39, a: "Best" }, { i: "RM", n: "Rui M.", r: 31, a: "Good" }];

export function UnifiedDashboard() {
  return (
    <figure className="ud" data-own="tilt" aria-label="Frubia unified support dashboard on a tablet, with sample data: ticket counts, recent tickets, live chat, SLA timers, customer ratings and agent performance">
      <div className="ud-stage">
        <div className="ud-dev">
          <div className="ud-screen" aria-hidden="true">
            <aside className="ud-side">
              <p className="ud-logo"><span className="ud-mark"><Icon name="chat" className="h-3.5 w-3.5" /></span><b>Frubia</b></p>
              <ul>{NAV.map(([ic, l], i) => <li key={l} className={i ? "" : "is-on"}><Icon name={ic} className="h-3.5 w-3.5" /><span>{l}</span></li>)}</ul>
              <p className="ud-sample">Sample data</p>
            </aside>
            <div className="ud-main">
              <div className="ud-top">
                <b>Overview</b>
                <span className="ud-search"><Icon name="search" className="h-3 w-3" /><span>Search tickets, chats…</span></span>
                <span className="ud-me">SX</span>
              </div>
              <div className="ud-kpis">
                {KPIS.map((k) => (
                  <div key={k.l} className={`ud-kpi is-${k.c}`}>
                    <span className="ud-kpi-ic"><Icon name={k.icon} className="h-4 w-4" /></span>
                    <span className="ud-kpi-l">{k.l}</span><b>{k.v}</b><small>{k.n}</small>
                  </div>
                ))}
              </div>
              <div className="ud-row1">
                <section className="ud-p ud-table">
                  <h4>Recent tickets <em>Sample</em></h4>
                  <table>
                    <thead><tr><th>Ticket</th><th className="ud-opt2">Customer</th><th>Issue</th><th className="ud-opt">Product</th><th>Status</th><th className="ud-opt">Team</th></tr></thead>
                    <tbody>{ROWS.map((r) => <tr key={r.id}><td><code>{r.id}</code></td><td className="ud-opt2">{r.who}</td><td>{r.issue}</td><td className="ud-opt">{r.p}</td><td><span className={`ud-s is-${r.c}`}>{r.s}</span></td><td className="ud-opt">{r.team}</td></tr>)}</tbody>
                  </table>
                </section>
                <section className="ud-p ud-chat">
                  <h4>Live chat <em className="is-live">Live</em></h4>
                  <p className="ud-who"><span className="ud-av">RS</span><span><b>Riya S.</b><small>Product 01 · Online</small></span></p>
                  <p className="ud-msg is-them">Hi, I can&apos;t sign in to my account</p>
                  <p className="ud-msg is-us">Thanks, checking your account now.</p>
                  <p className="ud-typing"><i /><i /><i /></p>
                </section>
              </div>
              <div className="ud-row2">
                <section className="ud-p ud-sla">
                  <h4>SLA timers</h4>
                  {SLA.map((s) => <div key={s.l} className="ud-bar2"><span>{s.l}</span><b className={`is-${s.c}`}>{s.v}</b><span className="ud-track"><span className={`is-${s.c}`} style={{ width: `${s.w}%` }} /></span></div>)}
                </section>
                <section className="ud-p ud-rate">
                  <h4>Customer ratings</h4>
                  {RATINGS.map((s) => <div key={s.l} className="ud-bar2"><span>{s.l}</span><b>{s.w}%</b><span className="ud-track"><span className={`is-${s.c}`} style={{ width: `${s.w}%` }} /></span></div>)}
                </section>
                <section className="ud-p ud-agents">
                  <h4>Agent performance</h4>
                  <table>
                    <thead><tr><th>Agent</th><th>Resolved</th><th>Rating</th></tr></thead>
                    <tbody>{AGENTS.map((a) => <tr key={a.i}><td><span className="ud-av is-sm">{a.i}</span>{a.n}</td><td>{a.r}</td><td><span className={`ud-s ${a.a === "Best" ? "is-done" : "is-open"}`}>{a.a}</span></td></tr>)}</tbody>
                  </table>
                </section>
              </div>
            </div>
          </div>
        </div>
        <div className="ud-floor" aria-hidden="true" />
      </div>
    </figure>
  );
}

/* ---------- Connected products and API intake ---------- */
const PRODUCT_TINT = ["#1677e8", "#67a6f4", "#0e52a5"];

function IntakeWide() {
  const routes = [
    "M170 43 C215 43 210 120 255 120 L568 120 C595 120 595 50 625 50",
    "M170 120 L625 120",
    "M170 197 C215 197 210 120 255 120 L568 120 C595 120 595 190 625 190",
  ];
  return (
    <svg className="sc-wide" viewBox="0 0 760 240" role="img" aria-label="Products connect with their project API key; Frubia takes in tickets and feature ideas and can send outbound webhooks">
      {routes.map((d) => <path key={d} d={d} className="sc-path" />)}
      {routes.map((d, i) => (
        <circle key={`p${i}`} r="5" className="sc-pk" fill={PRODUCT_TINT[i]}>
          <animateMotion dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      {[20, 97, 174].map((y, i) => (
        <g key={y}>
          <rect x="10" y={y} width="160" height="46" rx="12" className="sc-box" />
          <rect x="24" y={y + 12} width="22" height="22" rx="6" fill={PRODUCT_TINT[i]} />
          <text x="58" y={y + 28} className="sc-t">Product 0{i + 1}</text>
        </g>
      ))}
      <rect x="255" y="95" width="150" height="50" rx="14" className="sc-box is-acc" />
      <path d="M276 120a7 7 0 1 1 14 0 7 7 0 0 1-14 0Zm14 0h16m-4 0v6m-6-6v4" className="sc-ico" />
      <text x="314" y="125" className="sc-t sc-sm">API key</text>
      <circle cx="520" cy="120" r="48" className="sc-hub" />
      <text x="520" y="118" textAnchor="middle" className="sc-t sc-hub-t">Frubia</text>
      <text x="520" y="136" textAnchor="middle" className="sc-t sc-xs sc-hub-sub">Intake</text>
      {[["Ticket", 30], ["Feature idea", 100], ["Webhook out", 170]].map(([l, y], i) => (
        <g key={l}>
          <rect x="625" y={y} width="125" height="40" rx="20" className="sc-box" />
          <circle cx="644" cy={(y as number) + 20} r="5" fill={PRODUCT_TINT[i]} />
          <text x="656" y={(y as number) + 25} className="sc-t sc-sm">{l}</text>
        </g>
      ))}
    </svg>
  );
}

function IntakeTall() {
  const routes = [
    "M56 54 C56 95 165 85 165 120 L165 335 C165 360 55 350 55 380",
    "M165 54 L165 380",
    "M274 54 C274 95 165 85 165 120 L165 335 C165 360 275 350 275 380",
  ];
  return (
    <svg className="sc-tall" viewBox="0 0 330 430" role="img" aria-label="Products connect with their project API key; Frubia takes in tickets and feature ideas and can send outbound webhooks">
      {routes.map((d) => <path key={d} d={d} className="sc-path" />)}
      {routes.map((d, i) => (
        <circle key={`p${i}`} r="5" className="sc-pk" fill={PRODUCT_TINT[i]}>
          <animateMotion dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      {[8, 117, 226].map((x, i) => (
        <g key={x}>
          <rect x={x} y="10" width="96" height="44" rx="12" className="sc-box" />
          <rect x={x + 10} y="25" width="14" height="14" rx="4" fill={PRODUCT_TINT[i]} />
          <text x={x + 30} y="37" className="sc-t sc-xs">Product 0{i + 1}</text>
        </g>
      ))}
      <rect x="90" y="120" width="150" height="46" rx="14" className="sc-box is-acc" />
      <path d="M110 143a7 7 0 1 1 14 0 7 7 0 0 1-14 0Zm14 0h16m-4 0v6m-6-6v4" className="sc-ico" />
      <text x="148" y="148" className="sc-t sc-sm">API key</text>
      <circle cx="165" cy="255" r="46" className="sc-hub" />
      <text x="165" y="253" textAnchor="middle" className="sc-t sc-hub-t">Frubia</text>
      <text x="165" y="271" textAnchor="middle" className="sc-t sc-xs sc-hub-sub">Intake</text>
      {[["Ticket", 5], ["Feature idea", 115], ["Webhook out", 225]].map(([l, x]) => (
        <g key={l}>
          <rect x={x} y="380" width="100" height="38" rx="19" className="sc-box" />
          <text x={(x as number) + 50} y="404" textAnchor="middle" className="sc-t sc-xs">{l}</text>
        </g>
      ))}
    </svg>
  );
}

export function IntakeArt() {
  return (
    <figure className="sc-fig sc-intake" data-own="packets">
      <IntakeWide />
      <IntakeTall />
    </figure>
  );
}

/* ---------- Automated routing and quality checks (the three safeguards) ---------- */
function Check({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g className="sc-chk" style={{ "--n": n } as CSSProperties}>
      <circle cx={x} cy={y} r="11" />
      <path d={`M${x - 5} ${y}l3.5 3.5 6.5-7`} />
    </g>
  );
}

export function RoutingArt() {
  return (
    <figure className="sc-fig sc-route" data-own="checks">
      <svg viewBox="0 0 420 290" role="img" aria-label="A new ticket is routed to a team leader and a member; work of an absent member is covered; feature ideas need manager approval before developers see them; access follows each role">
        <path d="M122 40H176M204 40H248M330 60V88M330 124V142M132 240H150M290 240H308" className="sc-path is-solid" />
        <path d="M330 124V142" className="sc-path is-dash" />
        <rect x="10" y="20" width="112" height="40" rx="12" className="sc-box" />
        <text x="66" y="45" textAnchor="middle" className="sc-t">New ticket</text>
        <rect x="176" y="26" width="28" height="28" rx="6" transform="rotate(45 190 40)" className="sc-box is-acc" />
        <text x="190" y="80" textAnchor="middle" className="sc-t sc-xs">Auto-route</text>
        <rect x="248" y="20" width="162" height="40" rx="12" className="sc-box" />
        <text x="329" y="45" textAnchor="middle" className="sc-t">Team leader</text>
        <rect x="248" y="88" width="162" height="36" rx="12" className="sc-box is-away" />
        <text x="329" y="111" textAnchor="middle" className="sc-t sc-sm is-away">Member · away</text>
        <rect x="248" y="142" width="162" height="36" rx="12" className="sc-box is-acc" />
        <text x="329" y="165" textAnchor="middle" className="sc-t sc-sm">Member · covering</text>
        <rect x="10" y="120" width="170" height="38" rx="19" className="sc-box" />
        <path d="M30 139h12v9H30zm2 0v-4a4 4 0 0 1 8 0v4" className="sc-ico" />
        <text x="50" y="144" className="sc-t sc-sm">Role-based access</text>
        <rect x="10" y="220" width="122" height="40" rx="12" className="sc-box" />
        <text x="71" y="245" textAnchor="middle" className="sc-t">Feature idea</text>
        <rect x="150" y="220" width="140" height="40" rx="12" className="sc-box is-acc" />
        <text x="220" y="245" textAnchor="middle" className="sc-t sc-sm">Manager approval</text>
        <rect x="308" y="220" width="102" height="40" rx="12" className="sc-box" />
        <text x="359" y="245" textAnchor="middle" className="sc-t">Developers</text>
        <Check x={410} y={142} n={0} />
        <Check x={290} y={220} n={1} />
        <Check x={180} y={120} n={2} />
      </svg>
    </figure>
  );
}

/* ---------- Team collaboration: managers, team leaders, members, engineering ---------- */
function Avatar({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y - r * 0.22} r={r * 0.34} fill="#fff" opacity=".92" />
      <path d={`M${x - r * 0.58} ${y + r * 0.62}a${r * 0.58} ${r * 0.46} 0 0 1 ${r * 1.16} 0`} fill="#fff" opacity=".92" />
    </g>
  );
}

export function TeamArt() {
  return (
    <figure className="sc-fig sc-team">
      <svg viewBox="0 0 520 250" role="img" aria-label="A manager leads team leaders, team leaders lead team members, and work is handed off to engineering">
        <path d="M260 62V92H150V112M260 92H330V112M150 148V176H95V196M150 176H205V196M150 176V196M330 148V176H300V196M330 176H360V196" className="sc-path is-solid" />
        <path d="M350 130H418" className="sc-path is-dash" />
        <text x="384" y="122" textAnchor="middle" className="sc-t sc-xs">Handoff</text>
        <Avatar x={260} y={40} r={22} fill="#0a3a75" />
        <text x="292" y="45" className="sc-t">Manager</text>
        <Avatar x={150} y={130} r={18} fill="#125cb5" />
        <Avatar x={330} y={130} r={18} fill="#125cb5" />
        <text x="124" y="135" textAnchor="end" className="sc-t sc-sm">Team leaders</text>
        {[95, 150, 205, 300, 360].map((x) => <Avatar key={x} x={x} y={210} r={14} fill="#1d6fd6" />)}
        <text x="230" y="246" textAnchor="middle" className="sc-t sc-sm">Team members</text>
        <rect x="418" y="106" width="94" height="48" rx="12" className="sc-box is-eng" />
        <path d="M446 124l-6 6 6 6M484 124l6 6-6 6M469 121l-8 18" className="sc-ico" />
        <text x="465" y="174" textAnchor="middle" className="sc-t sc-sm">Engineering</text>
      </svg>
    </figure>
  );
}
