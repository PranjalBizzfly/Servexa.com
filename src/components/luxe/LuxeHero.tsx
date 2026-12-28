"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { SITE } from "@/content/pages";

/*
 * Home hero: headline, CTAs, the live-simulation control and the isometric "router" canvas on the right.
 * The simulation runs four steps (customer ask, auto-route, fast reply, 5-star resolution) and drives the control and
 * the canvas together: the active cards light up, their light trails run hot, the ticket status changes and
 * "+1 Resolved" pops on the last step. Everything on the canvas is illustrative; the canvas says "Simulated data".
 *
 * The markup is static (server-rendered); one effect wires the motion, writing straight to the DOM so nothing
 * re-renders while it runs. Loops stop when the hero is off screen; with reduced motion the last step is shown,
 * paused, with nothing moving.
 */

const P = {
  check: "M5 12.5l4.5 4.5L19 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  play: "M7 4.5v15l13-7.5z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  users: "M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  crown: "M3 8l4 4 5-7 5 7 4-4-2 11H5z",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3.5 5.5",
  chat: "M4 5h16v11H9l-5 4z",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
};
const Ico = ({ d, fill = false, w = 2 }: { d: string; fill?: boolean; w?: number }) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const STEPS = [
  { title: "Customer Asks", status: "New", router: "Receiving", hot: ["ticket"], links: ["ticket-router"], live: "Step 1: a customer asks for help in the in-app chat." },
  { title: "Auto-Assigned", status: "Assigned", router: "Routing → Agents", hot: ["router", "managers", "leaders"], links: ["router-managers", "router-leaders", "router-agents", "managers-leaders", "leaders-agents"], live: "Step 2: the ticket is assigned automatically to an available agent." },
  { title: "Reply Never Missed", status: "Replying", router: "Assigned", hot: ["agents", "avg"], links: ["leaders-agents", "router-agents"], live: "Step 3: the agent replies inside the SLA, so no reply is missed." },
  { title: "Rated On Close", status: "Resolved ★5", router: "Closed loop", hot: ["csat", "sla", "agents"], links: ["router-agents"], live: "Step 4: the chat closes and the customer rates it." },
];
const STEP_MS = 2800;

// Where each card should appear: [screen x, screen y of the card's bottom centre, lift above the floor], relative to
// the floor centre. layout() solves the floor point under each card from these.
const NODES: Record<"wide" | "narrow", Record<string, [number, number, number]>> = {
  wide: {
    router: [0, -38, 46], sla: [0, -200, 150], managers: [-190, -114, 60], leaders: [190, -110, 60],
    ticket: [-205, 22, 30], agents: [200, 10, 30], pop: [200, -58, 110], csat: [172, 84, 60], avg: [-185, 98, 60], eng: [0, 152, 24],
  },
  narrow: {
    router: [0, -38, 46], sla: [0, -192, 150], managers: [-130, -118, 56], leaders: [130, -118, 56],
    ticket: [-84, 112, 30], agents: [100, 74, 30], pop: [104, 4, 100], csat: [92, 152, 40], avg: [-150, 240, 20], eng: [-84, 196, 20],
  },
};
const LINKS: [string, string, number, string?][] = [
  ["ticket", "router", 1], ["router", "managers", -1], ["router", "leaders", 1], ["router", "agents", -1], ["router", "eng", 1],
  ["managers", "leaders", 1], ["leaders", "agents", 1], ["agents", "eng", 1, "esc"],
];

export default function LuxeHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current!;
    const $ = <T extends Element = HTMLElement>(s: string) => hero.querySelector(s) as T;
    const $$ = <T extends Element = HTMLElement>(s: string) => [...hero.querySelectorAll(s)] as T[];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn as EventListener);
      cleanups.push(() => el.removeEventListener(type, fn as EventListener));
    };

    /* magnetic buttons and sparks */
    if (fine && !reduced) $$(".lx-magnet").forEach((el) => {
      on(el, "pointermove", (e) => {
        const b = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - b.left - b.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - b.top - b.height / 2) * 0.32).toFixed(1)}px)`;
      });
      on(el, "pointerleave", () => { el.style.transform = ""; });
    });
    const burst = (host: HTMLElement, n = 9) => {
      if (reduced) return;
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.className = "lx-spark";
        host.appendChild(s);
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 34 + Math.random() * 30;
        s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d * 1.6}px, ${Math.sin(a) * d * 0.8}px) scale(0)`, opacity: 0 }],
          { duration: 650 + Math.random() * 300, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => s.remove();
      }
    };
    const start = $(".lx-start");
    let sparkAt = 0;
    on(start, "pointerenter", () => { const t = performance.now(); if (t - sparkAt > 700) { sparkAt = t; burst(start); } });
    on(start, "pointerdown", () => burst(start, 12));

    /* scene layout */
    const stage = $(".lx-stage"), tilt = $(".lx-tilt"), scene = $(".lx-scene"), trails = $<SVGSVGElement>(".lx-trails");
    const layout = () => {
      const narrow = stage.clientWidth < 560;
      const fw = narrow ? 440 : 640, fh = narrow ? 480 : 600, F = narrow ? 360 : 440, c = F / 2;
      stage.classList.toggle("narrow", narrow);
      stage.style.setProperty("--fw", fw + "px");
      stage.style.setProperty("--fh", fh + "px");
      stage.style.setProperty("--cy", narrow ? "50%" : "46%");
      stage.style.setProperty("--s", Math.min(1, stage.clientWidth / fw).toFixed(4));
      scene.style.setProperty("--F", String(F));
      const SIN = Math.sin((55 * Math.PI) / 180), COS = Math.cos((55 * Math.PI) / 180);
      const geo: Record<string, { u: number; v: number }> = {};
      for (const [key, [X, Ya, z]] of Object.entries(NODES[narrow ? "narrow" : "wide"])) {
        const Yp = (Ya + SIN * z) / COS;                                  // undo the lift, then the floor's foreshortening
        const u = c + (X - Yp) / Math.SQRT2, v = c + (X + Yp) / Math.SQRT2;  // undo the 45deg turn
        geo[key] = { u, v };
        const el = scene.querySelector<HTMLElement>(`[data-node="${key}"]`)!;
        el.style.setProperty("--u", u.toFixed(1));
        el.style.setProperty("--v", v.toFixed(1));
        el.style.setProperty("--z", String(z));
      }
      const curve = (a: { u: number; v: number }, b: { u: number; v: number }, bend: number) => {
        const mx = (a.u + b.u) / 2, my = (a.v + b.v) / 2, dx = b.u - a.u, dy = b.v - a.v;
        return `M${a.u.toFixed(1)} ${a.v.toFixed(1)}Q${(mx - dy * 0.16 * bend).toFixed(1)} ${(my + dx * 0.16 * bend).toFixed(1)} ${b.u.toFixed(1)} ${b.v.toFixed(1)}`;
      };
      let out = `<defs><radialGradient id="lx-fn-grad"><stop offset="0" stop-color="#2563eb"/><stop offset=".45" stop-color="rgba(56,189,248,.45)"/><stop offset="1" stop-color="rgba(56,189,248,0)"/></radialGradient></defs><g>`;
      ([[0.18, "c"], [0.13, "a"], [0.09, "b"]] as const).forEach(([r, cl]) => { out += `<circle class="lx-hub ${cl}" cx="${c}" cy="${c}" r="${(F * r).toFixed(1)}"/>`; });
      out += `<circle class="lx-radar" cx="${c}" cy="${c}" r="${(F * 0.16).toFixed(1)}"/></g>`;
      LINKS.forEach(([a, b, bend, kind], i) => {
        const d = curve(geo[a], geo[b], bend), dl = -((i * 1.37) % 3);
        out += `<g class="lx-tr${kind ? " " + kind : ""}" data-k="${a}-${b}"><path class="lx-tr-glow" d="${d}"/><path class="lx-tr-base" d="${d}"/>`
          + `<path class="lx-tr-dots" d="${d}" pathLength="100" style="animation-delay:${dl.toFixed(2)}s"/><path class="lx-tr-pulse" d="${d}" pathLength="100" style="animation-delay:${(dl * 1.3).toFixed(2)}s"/>`
          + `<path class="lx-tr-hot" d="${d}" pathLength="100"/></g>`;
      });
      ["ticket", "managers", "leaders", "agents", "eng"].forEach((key, i) => {
        const { u, v } = geo[key];
        out += `<circle class="lx-fn" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="13"/><circle class="lx-fn-ring" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="9" style="animation-delay:${(-i * 0.7).toFixed(1)}s"/>`;
      });
      trails.setAttribute("viewBox", `0 0 ${F} ${F}`);
      trails.innerHTML = out;
      paintStep(false);
    };
    $$(".lx-bob").forEach((b) => b.style.setProperty("--d", (-Math.random() * 4).toFixed(2) + "s"));   // never bob in unison

    /* simulation */
    const items = $$("[data-steps] li"), fill = $("[data-fill]"), head = $("[data-head]");
    const statusEl = $("[data-status]"), routerEl = $("[data-router]"), agentsEl = $("[data-agents]"), popEl = $("[data-pop]"), liveEl = $("[data-live]");
    const toggle = $<HTMLButtonElement>("[data-toggle]"), rateEl = $("[data-rate]");
    const typingHTML = agentsEl.innerHTML;
    const tcard = $(".lx-tcard");
    let step = reduced ? 3 : 0, elapsed = 0, playing = !reduced, lastT = 0, simRaf = 0, heroVisible = true;
    function paintStep(announce: boolean) {
      const s = STEPS[step];
      items.forEach((li, j) => {
        li.classList.toggle("is-on", j === step);
        li.classList.toggle("is-done", j < step);
        li.querySelector("button")!.setAttribute("aria-current", j === step ? "step" : "false");
      });
      statusEl.textContent = s.status;
      statusEl.dataset.s = String(step);
      routerEl.textContent = s.router;
      agentsEl.innerHTML = step === 3 ? "Replied ✓" : typingHTML;
      scene.querySelectorAll<HTMLElement>(".lx-bb").forEach((b) => b.classList.toggle("is-hot", s.hot.includes(b.dataset.node!)));
      trails.querySelectorAll<SVGGElement>(".lx-tr").forEach((t) => t.classList.toggle("is-hot", s.links.includes(t.dataset.k!)));
      if (announce) {
        liveEl.textContent = s.live;
        // a subtle 3D depth flip of the ticket card between steps
        if (!reduced) tcard.animate([
          { transform: "translateX(-50%) perspective(700px) rotateX(0deg) translateZ(0px)" },
          { transform: "translateX(-50%) perspective(700px) rotateX(-18deg) translateZ(-26px)", offset: 0.42 },
          { transform: "translateX(-50%) perspective(700px) rotateX(0deg) translateZ(0px)" },
        ], { duration: 720, easing: "cubic-bezier(.3,.7,.2,1)" });
        if (step === 3 && !reduced) { popEl.classList.remove("go"); void popEl.offsetWidth; popEl.classList.add("go"); }
      }
    }
    const paintProgress = () => {
      const p = Math.min(1, (step + elapsed / STEP_MS) / 4);
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      head.style.transform = `translateX(${(p * fill.offsetWidth).toFixed(1)}px)`;
    };
    const simLoop = (now: number) => {
      const dt = Math.min(400, now - lastT);
      lastT = now;
      if (playing) { elapsed += dt; if (elapsed >= STEP_MS) { elapsed = 0; step = (step + 1) % 4; paintStep(true); } }
      paintProgress();
      simRaf = playing && heroVisible ? requestAnimationFrame(simLoop) : 0;
    };
    const runSim = () => { if (!simRaf && playing && heroVisible) { lastT = performance.now(); simRaf = requestAnimationFrame(simLoop); } };
    const setPlaying = (p: boolean) => {
      playing = p;
      toggle.setAttribute("aria-pressed", String(p));
      toggle.querySelector("span")!.textContent = p ? "Pause" : "Play";
      toggle.querySelector("path")!.setAttribute("d", p ? P.pause : P.play);
      if (p) runSim(); else paintProgress();
    };
    on(toggle, "click", () => setPlaying(!playing));
    items.forEach((li, j) => on(li.querySelector("button")!, "click", () => { elapsed = 0; step = j; paintStep(true); paintProgress(); }));
    const rateTimer = setInterval(() => { if (playing && heroVisible && !document.hidden) rateEl.textContent = String(124 + Math.round((Math.random() - 0.5) * 12)); }, 900);
    cleanups.push(() => clearInterval(rateTimer));

    layout();
    const ro = new ResizeObserver(() => { layout(); paintProgress(); });
    ro.observe(stage);
    cleanups.push(() => ro.disconnect());
    setPlaying(playing);
    paintProgress();

    /* cursor tilt, with an idle sway so the canvas is never quite still */
    const tl = { x: 0, y: 0, tx: 0, ty: 0, hover: false };
    let tiltRaf = 0;
    on(stage, "pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const b = stage.getBoundingClientRect();
      tl.ty = ((e.clientX - b.left) / b.width - 0.5) * 16;
      tl.tx = -((e.clientY - b.top) / b.height - 0.5) * 12;
      tl.hover = true;
    });
    on(stage, "pointerleave", () => { tl.hover = false; });
    const tiltLoop = (now: number) => {
      const tx = tl.hover ? tl.tx : Math.sin(now * 0.00042) * 2.6, ty = tl.hover ? tl.ty : Math.cos(now * 0.00031) * 3.4;
      tl.x += (tx - tl.x) * 0.06;
      tl.y += (ty - tl.y) * 0.06;
      tilt.style.transform = `perspective(1300px) rotateX(${tl.x.toFixed(3)}deg) rotateY(${tl.y.toFixed(3)}deg)`;
      tiltRaf = heroVisible ? requestAnimationFrame(tiltLoop) : 0;
    };
    const runTilt = () => { if (!tiltRaf && heroVisible && !reduced) tiltRaf = requestAnimationFrame(tiltLoop); };
    runTilt();

    /* off screen: pause the CSS loops and both rAF loops */
    const io = new IntersectionObserver(([e]) => {
      heroVisible = e.isIntersecting;
      hero.classList.toggle("lx-paused", !heroVisible);
      if (heroVisible) { runSim(); runTilt(); }
    }, { rootMargin: "120px 0px" });
    io.observe(hero);

    return () => {
      io.disconnect();
      cancelAnimationFrame(simRaf);
      cancelAnimationFrame(tiltRaf);
      cleanups.forEach((f) => f());
    };
  }, []);

  return (
    <section ref={ref} className="lx-hero" aria-labelledby="lx-title">
      <div className="lx-copy">
        <span className="lx-eyebrow lx-fade" style={{ "--dl": ".05s" } as CSSProperties}><i><Ico d={P.check} w={3} /></i>Centralized Support Management Platform</span>
        <h1 id="lx-title" className="lx-h1" aria-label="One Platform. Every Project. Happier Teams.">
          <span className="ln" aria-hidden="true"><Word i={0}>One</Word> <Word i={1}>Platform.</Word></span>
          <span className="ln" aria-hidden="true"><Word i={2} gloss>Every</Word> <Word i={3} gloss>Project.</Word></span>
          <span className="ln" aria-hidden="true"><Word i={4} gloss>Happier</Word> <Word i={5} gloss>Teams.</Word></span>
        </h1>
        <p className="lx-lead lx-fade" style={{ "--dl": ".7s" } as CSSProperties}>Frubia connects your projects with their support teams, helping teams receive, route, track, and resolve requests instantly from one centralized platform.</p>

        <div className="lx-ctas lx-fade" style={{ "--dl": ".85s" } as CSSProperties}>
          <a className="lx-start lx-magnet" href={SITE.app.signup}>
            <span className="lx-start-glow" aria-hidden="true" />
            <span className="lx-start-face">Start Free <Ico d={P.arrow} w={2.4} /></span>
          </a>
          {/* Opens the Book Demo popup (BookDemo listens for links to the booking page). */}
          <a className="lx-watch lx-magnet" href={SITE.app.bookCall}>
            <span className="lx-play" aria-hidden="true"><Ico d={P.play} fill /></span>Watch Demo
          </a>
        </div>
        <ul className="lx-trust lx-fade" style={{ "--dl": ".95s" } as CSSProperties}>
          <li><Ico d={P.lock} />Secure Integration</li>
          <li><Ico d={P.users} />Role-Based Access</li>
          <li><Ico d={P.clock} />Real-Time Tracking</li>
        </ul>

        <div className="lx-sim lx-fade" style={{ "--dl": "1.05s" } as CSSProperties} role="group" aria-label="Live simulation of a support request">
          <div className="lx-sim-top">
            <span className="lx-live" aria-hidden="true" /><span>LIVE SIMULATION:</span>
            <span className="lx-rate"><b data-rate>124</b> requests/sec</span>
            <button type="button" className="lx-sim-toggle" aria-pressed="true" data-toggle><Ico d={P.pause} fill /><span>Pause</span></button>
          </div>
          <ol className="lx-steps" data-steps>
            {STEPS.map((s, i) => (
              <li key={s.title} className={i === 0 ? "is-on" : undefined}>
                <button type="button" aria-current={i === 0 ? "step" : "false"}><span className="n">{i + 1}</span><span className="t"><small>Step {i + 1}</small>{s.title}</span></button>
              </li>
            ))}
          </ol>
          <div className="lx-track" aria-hidden="true"><span className="lx-fill" data-fill /><span className="lx-knob" data-head /></div>
          <p className="sr-only" aria-live="polite" data-live />
        </div>
      </div>

      <div className="lx-stage lx-fade" style={{ "--dl": ".4s" } as CSSProperties} role="img"
        aria-label="Animated illustration with simulated data: ticket #4402 reaches the Frubia router, which routes it to managers, team leaders, support agents and engineering, and the chat closes with a five-star rating.">
        <div className="lx-fit">
          <div className="lx-tilt">
            <div className="lx-scene">
              <div className="lx-floor"><svg className="lx-trails" /></div>

              <div className="lx-bb lx-router" data-node="router"><div className="lx-bob" style={{ "--a": "5px" } as CSSProperties}>
                <div className="lx-core"><span className="lx-halo" /><span className="lx-ring a" /><span className="lx-ring b" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <span className="lx-orbc"><img src="/logo.png" alt="" width={38} height={38} /></span></div>
                <div className="lx-rlabel"><b>FRUBIA AI ROUTER</b><small data-router>Receiving</small></div>
              </div></div>

              <div className="lx-bb" data-node="ticket"><div className="lx-bob" style={{ "--a": "7px" } as CSSProperties}>
                <div className="lx-bbc lx-c3 lx-tcard">
                  <div className="lx-t-top"><span className="lx-t-id">TICKET #4402</span><span className="lx-t-status" data-status>New</span></div>
                  <p className="lx-t-q">&ldquo;Can&apos;t access dashboard&rdquo;</p>
                  <div className="lx-t-meta"><span className="lx-av">AK</span>Customer · in-app chat</div>
                </div><span className="lx-stalk" />
              </div></div>

              <Node k="managers" icon={P.crown} title="Managers" sub="Full oversight" />
              <Node k="leaders" icon={P.team} title="Team Leaders" sub={<><i className="ok" />98.8% SLA</>} />
              <Node k="agents" icon={P.chat} title="Support Agents" sub={<>Typing <span className="lx-typing"><i /><i /><i /></span></>} subRef="agents" />
              <Node k="eng" icon={P.wrench} title="Engineering" sub="Escalations" eng />

              <Chip k="avg" a="9px" icon={P.bolt} fill>Avg Response: <b>&lt; 15s</b></Chip>
              <Chip k="sla" a="10px" icon={P.check} tone="green" w={3}>SLA: <b>100% Met</b></Chip>
              <Chip k="csat" a="8px" icon={P.star} tone="gold" fill>CSAT: <b>4.9/5</b> <span className="lx-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span><span>★</span><span>★</span></span></Chip>
              <div className="lx-bb" data-node="pop"><div className="lx-bob" style={{ "--a": "4px" } as CSSProperties}>
                <div className="lx-bbc"><div className="lx-pop" data-pop>+1 Resolved 🎉</div></div>
              </div></div>
            </div>
          </div>
        </div>
        <p className="lx-note">Simulated data</p>
      </div>
    </section>
  );
}

function Word({ i, gloss, children }: { i: number; gloss?: boolean; children: string }) {
  return <span className="lx-w"><span className={gloss ? "lx-gloss" : undefined} style={{ "--i": i } as CSSProperties}>{children}</span></span>;
}

function Node({ k, icon, title, sub, eng, subRef }: { k: string; icon: string; title: string; sub: ReactNode; eng?: boolean; subRef?: string }) {
  return (
    <div className="lx-bb" data-node={k}><div className="lx-bob">
      <div className={`lx-bbc lx-c3 lx-node${eng ? " eng" : ""}`}><span className="lx-node-ic"><Ico d={icon} /></span><span><b>{title}</b><small data-agents={subRef === "agents" ? "" : undefined}>{sub}</small></span></div>
      <span className="lx-stalk" />
    </div></div>
  );
}

function Chip({ k, a, icon, tone, fill, w, children }: { k: string; a: string; icon: string; tone?: "green" | "gold"; fill?: boolean; w?: number; children: ReactNode }) {
  return (
    <div className="lx-bb" data-node={k}><div className="lx-bob" style={{ "--a": a } as CSSProperties}>
      <div className={`lx-bbc lx-c3 lx-chip${tone ? " " + tone : ""}`}><span className="ci"><Ico d={icon} fill={fill} w={w} /></span>{children}</div>
    </div></div>
  );
}
