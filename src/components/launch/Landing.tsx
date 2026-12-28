"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/pages";

const STAGES = ["Received", "Routed", "In progress", "Resolved", "Rated"];

/** Runs a step counter while the element is on screen. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, seen] as const;
}

export function Orbit() {
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", `${((e.clientX - b.left) / b.width - 0.5) * 24}px`);
    e.currentTarget.style.setProperty("--py", `${((e.clientY - b.top) / b.height - 0.5) * 24}px`);
  };
  return (
    <div className="orbit" onPointerMove={move} role="img" aria-label="Illustration: requests from several products orbiting one Frubia workspace">
      <div className="orbit-scene">
        {["Tickets", "Live chat", "SLAs"].map((label, i) => (
          <div key={label} className="ring" style={{ inset: `${i * 16}%`, animationDuration: `${34 - i * 8}s` }}>
            <span style={{ animationDuration: `${34 - i * 8}s` }}>{label}</span>
          </div>
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={76} height={76} className="orbit-core" />
      </div>
      <p className="absolute bottom-0 right-0 text-xs text-muted">Illustrative</p>
    </div>
  );
}

function Pick({ label, value, onPick, options }: { label: string; value: string; onPick: (v: string) => void; options: string[] }) {
  return (
    <div role="group" aria-label={label} className="mt-4">
      <p className="text-sm font-bold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => <button key={o} type="button" className="chip" aria-pressed={o === value} onClick={() => onPick(o)}>{o}</button>)}
      </div>
    </div>
  );
}

export function Demo() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [product, setProduct] = useState("Product 01");
  const [kind, setKind] = useState("Payment issue");
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setInterval(() => setStep((s) => (still ? STAGES.length - 1 : Math.min(s + 1, STAGES.length - 1))), still ? 0 : 1100);
    return () => clearInterval(t);
  }, [seen, run]);
  return (
    <div ref={ref} className="grid gap-5 lg:grid-cols-[2fr_3fr]">
      <div className="card p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-muted">Build a sample request</p>
        <Pick label="Product" value={product} onPick={setProduct} options={["Product 01", "Product 02", "Product 03"]} />
        <Pick label="Request" value={kind} onPick={setKind} options={["Payment issue", "Can't sign in", "Export delay"]} />
        <button type="button" className="btn btn-primary mt-6 w-full" onClick={() => { setStep(0); setRun((r) => r + 1); }}>Send request</button>
      </div>
      <div className="card p-6">
        <p className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted"><span>Ticket journey</span><span>Illustrative</span></p>
        <p className="mt-3 text-lg font-bold">{kind} · {product}</p>
        <div className="mt-4 h-2 rounded-full bg-line">
          <div className="h-full origin-left rounded-full bg-accent transition-transform duration-700" style={{ transform: `scaleX(${(step + 1) / STAGES.length})` }} />
        </div>
        <ol className="mt-4 space-y-2">
          {STAGES.map((s, i) => (
            <li key={s} className={`flex justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${i <= step ? "border-accent" : "border-line opacity-45"}`}>
              <span>{s}</span><span aria-hidden="true">{i <= step ? "✓" : "·"}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const ENGINE = [
  { title: "Connect", text: "Each product is registered and connected with its own project API key.", rows: ["Product 01 · API key added", "Product 02 · API key added", "Chat widget ready"] },
  { title: "Receive", text: "Tickets and feature ideas from your products land in Frubia automatically.", rows: ["Ticket · Payment issue", "Live chat · Can't sign in", "Feature idea · Bulk export"] },
  { title: "Route", text: "Requests flow from Manager to Team Leader to Member, so each one has an owner.", rows: ["Manager", "Team Leader", "Member · owner"] },
  { title: "Close", text: "Work is tracked to resolution, and the customer rates it.", rows: ["Resolved", "SLA met", "Rating requested"] },
];

const STEPS = [
  { name: "Connect", text: "Register your product and add its project API key.", rows: ["Product registered", "API key added"] },
  { name: "Receive", text: "Requests from your products arrive in one workspace.", rows: ["Tickets", "Feature suggestions"] },
  { name: "Assign", text: "Each request gets an owner.", rows: ["Manager to Team Leader", "Team Leader to Member"] },
  { name: "Resolve", text: "Track the work to resolution and collect the rating.", rows: ["Resolved", "Customer rating"] },
];

export function Workflow() {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((x, n) => (
          <button key={x.name} type="button" aria-pressed={n === i} onClick={() => setI(n)} className={`border-t-4 py-3 text-left text-sm font-bold ${n <= i ? "border-accent" : "border-line text-muted"}`}>
            {n + 1}. {x.name}
          </button>
        ))}
      </div>
      <div key={s.name} className="page-enter card mt-5 p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-muted">Illustrative</p>
        <p className="mt-2 text-lg font-bold">{s.text}</p>
        {s.rows.map((r) => <p key={r} className="mt-3 rounded-xl border border-line px-4 py-3 text-sm">{r}</p>)}
        <a href={SITE.app.signup} className="btn btn-primary mt-5">Create your workspace</a>
      </div>
    </div>
  );
}

export function HeroCards() {
  // The whole scene turns toward the pointer; each layer sits at its own depth.
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ty", `${((e.clientX - b.left) / b.width - 0.5) * 22}deg`);
    e.currentTarget.style.setProperty("--tx", `${(0.5 - (e.clientY - b.top) / b.height) * 16}deg`);
  };
  const rest = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty("--tx");
    e.currentTarget.style.removeProperty("--ty");
  };
  return (
    <div className="hero-cards" onPointerMove={tilt} onPointerLeave={rest}>
      <div className="stage3d">
        <div className="layer-back"><Orbit /></div>
        <div className="hero-screen" aria-hidden="true">
          <p className="flex justify-between border-b border-line px-4 py-3 text-xs font-bold text-muted"><span>● ● ●&nbsp; Frubia workspace</span><span>Illustrative</span></p>
          {[["Payment issue", "Assigned", 40], ["API error", "In progress", 65], ["Export delay", "Resolved", 100]].map(([name, state, done], i) => (
            <div key={name} className="px-4 py-3">
              <p className="flex justify-between text-sm font-semibold"><span>{name}</span><span className="text-accent2">{state}</span></p>
              <div className="mt-2 h-1.5 rounded-full bg-line"><div className="bar-fill h-full rounded-full bg-accent" style={{ width: `${done}%`, animationDelay: `${0.5 + i * 0.25}s` }} /></div>
            </div>
          ))}
        </div>
        <div className="float-card floaty left-0 top-2"><b>New ticket</b><span>Product 02 · Payment issue</span></div>
        <div className="float-card floaty right-0 top-1/4" style={{ animationDelay: "1.5s" }}><b>SLA clock</b><span>First response due in 12 min</span></div>
        <div className="float-card floaty bottom-2 left-4" style={{ animationDelay: "3s" }}><b>Assigned</b><span>Owner set by Team Leader</span></div>
      </div>
    </div>
  );
}

export function Engine() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((li) => o.observe(li));
    return () => o.disconnect();
  }, []);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="hidden md:block">
        <div className="card sticky top-28 p-8" aria-hidden="true">
          <p className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted"><span>Stage {active + 1} of {ENGINE.length}</span><span>Illustrative</span></p>
          <p className="mt-3 text-2xl font-bold">{ENGINE[active].title}</p>
          <div key={active} className="page-enter mt-5 space-y-2">
            {ENGINE[active].rows.map((r) => <p key={r} className="rounded-xl border border-line px-4 py-3 text-sm font-semibold">{r}</p>)}
          </div>
          <div className="mt-6 h-2 rounded-full bg-line">
            <div className="h-full origin-left rounded-full bg-accent transition-transform duration-500" style={{ transform: `scaleX(${(active + 1) / ENGINE.length})` }} />
          </div>
        </div>
      </div>
      <ol ref={list} className="border-l-2 border-line">
        {ENGINE.map((s, i) => (
          <li key={s.title} data-i={i} className={`-ml-0.5 border-l-2 py-10 pl-6 md:py-20 ${i <= active ? "border-accent" : "border-transparent"}`}>
            <h3 className="text-xl font-bold">{i + 1}. {s.title}</h3>
            <p className="mt-2 text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export type Feature = { name: string; text: string; href: string; rows: string[] };

function Mock({ f }: { f: Feature }) {
  return (
    <span className="block w-full rounded-2xl border border-line bg-tint p-5 text-left">
      <span className="block text-xs font-bold uppercase tracking-widest text-muted">Illustrative</span>
      <span className="mt-2 block font-bold">{f.name}</span>
      {f.rows.map((r) => <span key={r} className="mt-3 block rounded-lg border border-line px-3 py-2 text-sm">{r}</span>)}
    </span>
  );
}

export function Showcase({ features }: { features: Feature[] }) {
  const [i, setI] = useState(0);
  const zoom = useRef<HTMLDialogElement>(null);
  const f = features[i];
  return (
    <>
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {features.map((x, n) => <button key={x.name} type="button" className="chip" aria-pressed={n === i} onClick={() => setI(n)}>{x.name}</button>)}
      </div>
      <div key={f.name} className="page-enter card grid items-center gap-8 p-6 md:grid-cols-2">
        <div>
          <h3 className="text-2xl font-bold">{f.name}</h3>
          <p className="mt-3 text-muted">{f.text}</p>
          <p className="mt-3 text-sm text-muted">Plan details have not been published.</p>
          <Link href={f.href} className="btn btn-ghost mt-5">Read about this</Link>
        </div>
        <button type="button" aria-label={`Enlarge the ${f.name} illustration`} onClick={() => zoom.current?.showModal()}><Mock f={f} /></button>
      </div>
      <dialog ref={zoom} className="launch-dialog max-w-xl" aria-label={`${f.name} illustration`} onClick={() => zoom.current?.close()}>
        <div className="p-6">
          <Mock f={f} />
          <button type="button" className="btn btn-ghost mt-4">Close</button>
        </div>
      </dialog>
    </>
  );
}

export function Compare() {
  const [at, setAt] = useState(50);
  const side = (title: string, items: string[]) => (
    <>
      <p className="font-bold">{title}</p>
      <ul className="mt-3 space-y-3 text-sm">
        {items.map((x) => (
          <li key={x}>
            <span aria-hidden="true" className={`mr-2 font-extrabold ${title === "With Frubia" ? "text-accent2" : "text-[#639ee5]"}`}>{title === "With Frubia" ? "✓" : "✕"}</span>
            {x}
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <div className="mx-auto max-w-3xl">
      <div className="relative grid overflow-hidden rounded-3xl border border-line">
        <div className="col-start-1 row-start-1 bg-tint p-6 text-right [&_li]:ml-auto [&_li]:max-w-[45%] [&_p]:ml-auto [&_p]:max-w-[45%]">
          {side("With Frubia", ["One workspace for every product", "An owner on each request", "SLA clocks on each ticket", "Work moves when someone is away"])}
        </div>
        <div className="nav-surface col-start-1 row-start-1 p-6 [&_li]:max-w-[45%] [&_p]:max-w-[45%]" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
          {side("The manual way", ["Requests spread across inboxes", "Ownership agreed by message", "Deadlines checked by hand", "Work waits for people to return"])}
        </div>
      </div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Slide to compare the manual way with Frubia" className="mt-4 w-full accent-[#1677e8]" />
    </div>
  );
}

export function Popup() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (sessionStorage.getItem("launch-popup")) return;
        sessionStorage.setItem("launch-popup", "1");
      } catch {}
      last.current = document.activeElement as HTMLElement | null;
      ref.current?.showModal();
      document.body.style.overflow = "hidden";
    }, 700);
    // Keep Tab and Shift+Tab inside the open popup (from the Design Kit's PromoPopup).
    const trap = (e: KeyboardEvent) => {
      const d = ref.current;
      if (e.key !== "Tab" || !d?.open) return;
      const items = d.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!items.length) return;
      const first = items[0], end = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || !d.contains(at))) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && (at === end || !d.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", trap);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog ref={ref} className="launch-dialog popup max-w-[980px]" aria-modal="true" aria-labelledby="popup-title" onClose={() => { document.body.style.overflow = ""; last.current?.focus?.({ preventScroll: true }); }} onClick={(e) => e.target === ref.current && close()}>
      <div className="relative grid md:grid-cols-[500px_1fr]">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white">✕</button>

        <div className="popup-art flex" role="img" aria-label="Illustration of a Frubia ticket list">
          <p className="popup-pill floaty self-start"><b>Tickets</b> · Live chat · SLAs</p>
          <div className="popup-window floaty">
            <p className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3 text-xs text-[#a9b4c6]">
              <i className="h-2.5 w-2.5 rounded-full bg-[#63a4f3]" /><i className="h-2.5 w-2.5 rounded-full bg-[#3c8df0]" /><i className="h-2.5 w-2.5 rounded-full bg-[#2870c8]" />
              <span className="ml-3">{SITE.name} · Tickets</span>
            </p>
            <ul className="bg-[#ffffff] px-4 py-1 text-xs text-[#1b2337]">
              {[["Payment issue", "Assigned"], ["Login issue", "In progress"], ["API error", "Waiting"], ["Export delay", "Resolved"]].map(([t, s]) => (
                <li key={t} className="flex justify-between border-b border-[#e1e6ee] py-3 last:border-0"><span className="font-semibold">{t}</span><span className="rounded-full bg-[#e8f2fd] px-2 py-0.5 text-[#125cb5]">{s}</span></li>
              ))}
            </ul>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-xs text-[#a9b4c6]">Illustrative</span>
            <p className="popup-pill floaty" style={{ animationDelay: "1.5s" }}><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#4c9bf0]" /><b>Smart assignment</b></p>
          </div>
        </div>

        <div className="p-6 sm:p-11">
          <div className="flex flex-wrap items-center gap-3 pr-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={34} height={34} className="rounded-lg bg-white p-1" />
            <span className="text-lg font-extrabold">{SITE.name}</span>
            <span className="rounded-full bg-[#4c9bf0]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#7db9ff]">Support management</span>
          </div>
          <h2 id="popup-title" className="mt-7 text-3xl font-extrabold leading-tight sm:text-4xl">Receive, route and resolve <span className="popup-grad">every request</span> in one place.</h2>
          <p className="mt-4 leading-relaxed text-[#a9b4c6]">{SITE.description} Start with a free 14-day trial.</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {["Tickets and live chat", "SLA tracking", "Role based access"].map((x) => <li key={x} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-bold">{x}</li>)}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => { close(); document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" }); }}>Explore {SITE.name} →</button>
            <a href={SITE.app.signup} className="btn border border-white/15">Start Free</a>
          </div>
          <p className="mt-4 text-xs text-[#a9b4c6]">No card needed · Close to view the full page</p>
        </div>
      </div>
    </dialog>
  );
}

export function StickyBar() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(scrollY > innerHeight * 0.8 && scrollY + innerHeight < document.documentElement.scrollHeight - 700);
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);
  if (!on) return null;
  return (
    <div data-float-avoid className="nav-surface page-enter fixed inset-x-0 bottom-0 z-30 border-t border-line py-3 pl-4 pr-20">
      <div className="flex items-center justify-center gap-4">
        <p className="hidden text-sm font-bold sm:block">Free 14-day trial. No card needed.</p>
        <a href={SITE.app.signup} className="btn btn-primary !py-2">Start free</a>
        <a href={SITE.app.bookCall} className="btn btn-ghost !py-2">Book a demo</a>
      </div>
    </div>
  );
}
