"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { PAGES } from "@/content/pages";

/*
 * Three feature cards, each with its own small loop that never stops: a ticket riding a circuit to the team
 * avatars (SVG SMIL), live SLA countdowns that tick every second, and five stars pulsing in turn with sparkles.
 * One cursor spotlight lights the borders across the whole grid. Cards tip up into place as they enter the
 * viewport. Loops pause off screen; with reduced motion they hold still.
 */
const page = (key: string) => `/${PAGES.find((p) => p.key === key)?.slug ?? key}`;
const ARROW = "M5 12h14M13 6l6 6-6 6";
const STAR = "M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z";
const BRANCHES = ["M52 105H112Q124 105 124 93V59Q124 47 136 47H252", "M52 105H252", "M52 105H112Q124 105 124 117V151Q124 163 136 163H252"];
const AVATARS: [string, number][] = [["AK", 47], ["PS", 105], ["RD", 163]];
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2, d = 70 + (i % 3) * 22;
  return { x: Math.round(Math.cos(a) * d * 1.3), y: Math.round(Math.sin(a) * d * 0.7), d: ((i % 5) * 0.2 + (i % 2) * 1.4).toFixed(1) };
});
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const hhmmss = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${mmss(s % 3600)}`;

const More = ({ href, children }: { href: string; children: string }) => (
  <a className="lx-more" href={href}>{children} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ARROW} /></svg></a>
);

export default function LuxeBento() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = ref.current!;
    const grid = sec.querySelector<HTMLElement>(".lx-b-grid")!;
    const cards = [...grid.querySelectorAll<HTMLElement>(".lx-b")];
    const smil = sec.querySelector<SVGSVGElement>("svg[data-smil]")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    // entrance
    if (!reduced && "IntersectionObserver" in window) {
      grid.classList.add("is-armed");
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.2 });
      cards.forEach((c) => io.observe(c));
      cleanups.push(() => io.disconnect());
    }
    // pause the loops off screen
    const vis = new IntersectionObserver(([e]) => {
      sec.classList.toggle("lx-paused", !e.isIntersecting);
      if (e.isIntersecting && !reduced) smil.unpauseAnimations(); else smil.pauseAnimations();
    }, { rootMargin: "120px 0px" });
    vis.observe(sec);
    cleanups.push(() => vis.disconnect());
    if (reduced) smil.pauseAnimations();

    // spotlight
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const move = (e: PointerEvent) => {
        grid.classList.add("is-lit");
        cards.forEach((c) => { const b = c.getBoundingClientRect(); c.style.setProperty("--mx", `${Math.round(e.clientX - b.left)}px`); c.style.setProperty("--my", `${Math.round(e.clientY - b.top)}px`); });
      };
      const leave = () => grid.classList.remove("is-lit");
      grid.addEventListener("pointermove", move);
      grid.addEventListener("pointerleave", leave);
      cleanups.push(() => { grid.removeEventListener("pointermove", move); grid.removeEventListener("pointerleave", leave); });
    }

    // live SLA timers: the first response counts down until the agent replies, then a new ticket starts
    const q = <T extends Element = HTMLElement>(s: string) => sec.querySelector(s) as T;
    const row = q("[data-sla-row]"), time = q("[data-sla-time]"), bar = q("[data-sla-bar]"), id = q("[data-sla-id]"), met = q("[data-sla-met]");
    const resTime = q("[data-res-time]"), resBar = q("[data-res-bar]");
    const TOTAL = 60;
    let ticket = 4417, remaining = 48, replyAt = 22, hold = 0, res = 7122;
    const paint = () => {
      time.textContent = mmss(remaining);
      bar.style.transform = `scaleX(${(remaining / TOTAL).toFixed(3)})`;
      row.classList.toggle("warn", remaining <= 20 && !hold);
      resTime.textContent = hhmmss(res);
      resBar.style.transform = `scaleX(${(res / 7200).toFixed(4)})`;
    };
    paint();
    const timer = window.setInterval(() => {
      if (document.hidden || reduced || sec.classList.contains("lx-paused")) return;
      res = res > 0 ? res - 1 : 7200;
      if (hold) {
        hold -= 1;
        if (hold === 0) {
          ticket += 1; id.textContent = `#${ticket}`;
          remaining = 40 + Math.floor(Math.random() * 18); replyAt = 14 + Math.floor(Math.random() * 18);
          row.classList.remove("is-met"); met.classList.remove("on");
        }
      } else if (remaining > replyAt) remaining -= 1;
      else { hold = 3; row.classList.add("is-met"); met.classList.add("on"); }
      paint();
    }, 1000);
    cleanups.push(() => clearInterval(timer));
    return () => cleanups.forEach((f) => f());
  }, []);

  return (
    <section ref={ref} className="lx-sec" aria-labelledby="lx-b-title">
      <div className="lx-wrap">
        <header className="lx-head">
          <span className="lx-kicker">Always In Motion</span>
          <h2 id="lx-b-title">Every Request, Moving Forward</h2>
          <p>Routing, timers and ratings run on their own, so nothing waits on a person to notice it.</p>
        </header>
        <div className="lx-b-grid">
          <article className="lx-b" style={{ "--i": 0 } as CSSProperties}>
            <div className="lx-viz">
              <svg className="lx-rv" viewBox="0 0 320 210" aria-hidden="true" data-smil>
                {BRANCHES.map((d, i) => <path key={"t" + i} id={`lx-rv-p${i}`} className="lx-rv-trace" d={d} />)}
                {BRANCHES.map((d, i) => <path key={"f" + i} className="lx-rv-flow" d={d} style={{ animationDelay: `${-i * 0.5}s` }} />)}
                <circle cx="124" cy="105" r="3.5" fill="#2563eb" />
                <rect className="lx-rv-src" x="18" y="83" width="38" height="44" rx="10" />
                <path d="M28 97h18M28 105h18M28 113h11" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
                <text className="lx-rv-label" x="37" y="146" textAnchor="middle">NEW</text>
                {AVATARS.map(([who, y], i) => (
                  <g key={who} className="lx-rv-av">
                    <circle className="bg" cx="272" cy={y} r="17" /><text x="272" y={y}>{who}</text>
                    <circle className="lx-rv-hit" cx="272" cy={y} r="17" opacity="0">
                      <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.56;.62;.8;1" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                      <animate attributeName="r" values="17;17;17;27;27" keyTimes="0;.56;.62;.8;1" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                    </circle>
                  </g>
                ))}
                {BRANCHES.map((_, i) => (
                  <g key={"k" + i} className="lx-rv-tk" opacity="0">
                    <rect x="-10" y="-7" width="20" height="14" rx="3.5" /><path d="M-5 -2h10M-5 2h6" />
                    <animateMotion dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.06;.56;1" calcMode="linear"><mpath href={`#lx-rv-p${i}`} /></animateMotion>
                    <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.54;.6;1" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                  </g>
                ))}
              </svg>
            </div>
            <h3>Auto-Routing</h3>
            <p>A new ticket goes straight to an available agent with capacity, then on to the team that owns it.</p>
            <More href={page("features/smart-assignment")}>Explore Smart Assignment</More>
          </article>

          <article className="lx-b" style={{ "--i": 1 } as CSSProperties}>
            <div className="lx-viz">
              <div className="lx-sla" aria-hidden="true">
                <div className="lx-sla-row" data-sla-row><div className="lx-sla-h"><b data-sla-id>#4417</b> First response due<span className="lx-sla-time" data-sla-time>00:48</span></div><div className="lx-sla-bar"><span data-sla-bar /></div></div>
                <div className="lx-sla-row"><div className="lx-sla-h"><b>#4409</b> Resolution target<span className="lx-sla-time" data-res-time>01:58:42</span></div><div className="lx-sla-bar"><span data-res-bar /></div></div>
                <div className="lx-sla-met" data-sla-met><span className="lx-pdot" />Replied in time · SLA met</div>
              </div>
            </div>
            <h3>Live SLA Timers</h3>
            <p>Response and resolution targets tick on every ticket, so the team sees what is due before it is late.</p>
            <More href={page("features/sla-management")}>Explore SLA Management</More>
          </article>

          <article className="lx-b" style={{ "--i": 2 } as CSSProperties}>
            <div className="lx-viz">
              <div className="lx-fb" aria-hidden="true">
                <div className="lx-fb-stars">
                  {[0, 1, 2, 3, 4].map((i) => <span key={i} className="lx-fb-star" style={{ "--i": i } as CSSProperties}><svg viewBox="0 0 24 24"><path d={STAR} /></svg></span>)}
                  <span className="lx-sparks">{SPARKS.map((s, i) => <i key={i} style={{ "--x": s.x, "--y": s.y, "--d": `${s.d}s` } as CSSProperties} />)}</span>
                </div>
                <p className="lx-fb-line"><b>5 / 5</b> · rated as the chat closed</p>
                <span className="lx-fb-chip"><span className="lx-pdot" />Rating sent to the agent</span>
              </div>
            </div>
            <h3>Instant Feedback</h3>
            <p>Customers rate the chat the moment it closes, and every rating lands with the agent and in your reports.</p>
            <More href={page("features/customer-ratings")}>Explore Customer Ratings</More>
          </article>
        </div>
      </div>
    </section>
  );
}
