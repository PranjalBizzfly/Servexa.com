"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { motionFamily, type MotionFamily } from "@/lib/motion";
import "./signature/signature.css";
import "./signature/lux3d.css";
import "./luxe/luxe-global.css";

// Scroll reveals, pointer tilt, magnetic buttons and click feedback.
// Content stays visible without JavaScript or with reduced motion.
// The copied homepage sections (.ref-home) keep their own animations.

// Each kind of element arrives differently, always rising (never sideways, so phones never scroll sideways).
// Individual transform properties leave hover transforms free.
// Cards that react to the pointer. Each family decides in card-motion.css what to do with the values set here:
// --mx/--my (pointer position in %, for lights), --px/--py (-0.5..0.5, for magnet pulls) and --rx/--ry (tilt).
const FX = [
  // plan cards stay flat so their prices and buttons are always sharp
  ".card:not(form, [aria-labelledby^=\"plan-\"])", ".pf-tile", ".ib-card", ".fp-card", ".hiw-step", ".fl-steps > li",
  ".fl-icon-row[href^=\"/teams-and-roles/\"]", ".of-card", ".as-card", ".rc-badge", ".rc-theme",
  // Deals & Offers (src/components/deals/deals.css): cards, the offer voucher and the benefit tiles tilt in 3D
  ".dl-card", ".dl-voucher", ".dl-benefit",
  // Features hub cards (src/components/signature): spotlight border + 3D tilt
  ".fx-card",
  // luxury signatures (src/components/signature/lux3d.css): about milestones, platform layers
  ".at-card", ".ps-item",
].join(", ");

type Reveal = { sel: string; from: Keyframe; to?: Keyframe; ms: number };
type Language = { reveals: Reveal[]; easing: string; stagger: number };

const LIFT = "perspective(1100px) rotateX(0deg) translateY(0px) scale(1)";
// Every page family speaks its own motion language, so no two kinds of page arrive the same way.
// All of them move only transform, translate, scale, rotate, opacity and clip-path (no layout); headings add a short blur.
const LANGUAGES: Record<MotionFamily, Language> = {
  // Default (corporate, legal and other pages): cards tip up out of the page, headings rise through a mask.
  default: {
    easing: "cubic-bezier(.16,1,.3,1)", stagger: 90,
    reveals: [
      { sel: ".card", from: { opacity: 0, transform: "perspective(1100px) rotateX(18deg) translateY(56px) scale(.95)" }, to: { transform: LIFT }, ms: 950 },
      { sel: "h1, h2", from: { opacity: 0, translate: "0 .55em", clipPath: "inset(-12% -4% 100% -4%)" }, ms: 1000 },
      { sel: "h3", from: { opacity: 0, translate: "0 .5em", clipPath: "inset(-12% -4% 100% -4%)" }, ms: 700 },
      { sel: "p, dd, dt", from: { opacity: 0, translate: "0 18px" }, ms: 700 },
      { sel: "li:not(.card)", from: { opacity: 0, translate: "0 16px" }, ms: 550 },
      { sel: ".btn, .chip, .eyebrow", from: { opacity: 0, scale: "0.85" }, ms: 500 },
      { sel: ".icon-chip", from: { opacity: 0, rotate: "-35deg", scale: "0.5" }, ms: 700 },
      { sel: "details, table, input, textarea, label", from: { opacity: 0, translate: "0 22px" }, ms: 600 },
      { sel: ".bands > section", from: { opacity: 0, translate: "0 40px", scale: "0.98" }, ms: 800 },
    ],
  },
  // Home, "real-time sync and speed": short, snappy arrivals, like messages landing.
  home: {
    easing: "cubic-bezier(.2,.9,.3,1)", stagger: 45,
    reveals: [
      { sel: ".card", from: { opacity: 0, scale: "0.96", translate: "0 14px" }, ms: 420 },
      { sel: "h2, h3", from: { opacity: 0, clipPath: "inset(-12% 100% -12% -4%)" }, ms: 520 },
      { sel: "p, li:not(.card)", from: { opacity: 0, translate: "0 8px" }, ms: 360 },
      { sel: ".btn, .chip", from: { opacity: 0, scale: "0.9" }, ms: 320 },
    ],
  },
  // About, "story and growth": everything unfolds outward from its centre line.
  about: {
    easing: "cubic-bezier(.22,1,.36,1)", stagger: 110,
    reveals: [
      { sel: ".card, .fl-icon-row", from: { opacity: 0, scale: "0.72 1" }, ms: 900 },
      { sel: "h2, h3", from: { opacity: 0, clipPath: "inset(-12% 50% -12% 50%)" }, ms: 950 },
      { sel: "p, li:not(.card)", from: { opacity: 0, clipPath: "inset(-12% 100% -12% -4%)" }, ms: 900 },
      { sel: ".btn, .chip", from: { opacity: 0, scale: "0.6 1" }, ms: 600 },
    ],
  },
  // Platform, "connected architecture": pieces snap into place like modules plugging in.
  platform: {
    easing: "cubic-bezier(.5,0,.1,1)", stagger: 70,
    reveals: [
      { sel: ".card, .fl-icon-row", from: { opacity: 0, scale: "0.9", rotate: "-1.5deg" }, ms: 650 },
      { sel: "h2, h3", from: { opacity: 0, clipPath: "inset(-12% 100% -12% -4%)" }, ms: 700 },
      { sel: "p, li:not(.card)", from: { opacity: 0 }, ms: 600 },
      { sel: ".btn, .chip", from: { opacity: 0, scale: "0.8" }, ms: 450 },
    ],
  },
  // Features, "interactive capabilities": cards swing in on a 3D hinge.
  features: {
    easing: "cubic-bezier(.16,1,.3,1)", stagger: 85,
    reveals: [
      { sel: ".card, .fx-card", from: { opacity: 0, transform: "perspective(900px) rotateY(-16deg) rotateX(8deg) scale(.94)" }, to: { transform: "perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)" }, ms: 900 },
      { sel: "h2, h3", from: { opacity: 0, scale: "0.94", clipPath: "inset(-12% -4% 100% -4%)" }, ms: 800 },
      { sel: "p, li:not(.card)", from: { opacity: 0, scale: "0.98" }, ms: 600 },
      { sel: ".btn, .chip", from: { opacity: 0, rotate: "-4deg", scale: "0.9" }, ms: 500 },
    ],
  },
  // Teams & roles, "collaboration and hierarchy": everyone springs into the room.
  roles: {
    easing: "cubic-bezier(.34,1.56,.64,1)", stagger: 95,
    reveals: [
      { sel: ".card, .fl-icon-row", from: { opacity: 0, scale: "0.8" }, ms: 800 },
      { sel: "h2, h3", from: { opacity: 0, scale: "0.88" }, ms: 700 },
      { sel: "p, li:not(.card)", from: { opacity: 0, scale: "0.94" }, ms: 600 },
      { sel: ".btn, .chip", from: { opacity: 0, scale: "0.7" }, ms: 550 },
    ],
  },
  // Product guide, "clarity and precision": crisp, short fades and a left-to-right wipe. No bounce, no travel.
  guide: {
    easing: "cubic-bezier(.4,0,.2,1)", stagger: 30,
    reveals: [
      { sel: "h2, h3", from: { opacity: 0, clipPath: "inset(-12% 100% -12% -4%)" }, ms: 380 },
      { sel: "p, li, dd, dt, .card", from: { opacity: 0 }, ms: 260 },
      { sel: "details, table", from: { opacity: 0 }, ms: 260 },
    ],
  },
  // Pricing, "value and decision": things roll up into view like an odometer wheel.
  pricing: {
    easing: "cubic-bezier(.2,.8,.2,1)", stagger: 80,
    reveals: [
      { sel: ".card", from: { opacity: 0, transform: "perspective(900px) rotateX(-24deg) translateY(30px)" }, to: { transform: "perspective(900px) rotateX(0deg) translateY(0px)" }, ms: 800 },
      { sel: "h2, h3", from: { opacity: 0, translate: "0 .7em", clipPath: "inset(100% -4% -12% -4%)" }, ms: 700 },
      { sel: "p, li:not(.card)", from: { opacity: 0, translate: "0 .5em", clipPath: "inset(100% -4% -12% -4%)" }, ms: 600 },
      { sel: ".btn, .chip", from: { opacity: 0, translate: "0 10px" }, ms: 500 },
    ],
  },
  // Contact, "warm and welcoming": slow, soft settling with nothing sudden.
  contact: {
    easing: "cubic-bezier(.25,.1,.25,1)", stagger: 140,
    reveals: [
      { sel: ".card:not(form)", from: { opacity: 0, scale: "0.97" }, ms: 1200 },
      { sel: "h2, h3", from: { opacity: 0, scale: "0.98" }, ms: 1100 },
      { sel: "p, li:not(.card)", from: { opacity: 0 }, ms: 1000 },
      { sel: ".btn, .chip", from: { opacity: 0, scale: "0.96" }, ms: 900 },
    ],
  },
  // Recognition, "prestige and trust": elements settle back from slightly closer, like a plaque being hung.
  recognition: {
    easing: "cubic-bezier(.19,1,.22,1)", stagger: 120,
    reveals: [
      { sel: ".card", from: { opacity: 0, scale: "1.06" }, ms: 1100 },
      { sel: "h2, h3", from: { opacity: 0, scale: "1.04", clipPath: "inset(-12% 50% -12% 50%)" }, ms: 1000 },
      { sel: "p, li:not(.card)", from: { opacity: 0, scale: "1.02" }, ms: 900 },
    ],
  },
};

// Headings and their subtitles share one luxury reveal on every page family except the guide (which stays crisp):
// a masked vertical glide, blur to sharp. It is listed first, so it claims headings before a family's own reveals.
const HEADING: Reveal = { sel: "h1, h2, h3, h2 + p, .eyebrow + h2 + p", from: { opacity: 0, translate: "0 24px", filter: "blur(4px)", clipPath: "inset(-12% -4% 100% -4%)" }, ms: 950 };
for (const [family, lang] of Object.entries(LANGUAGES)) if (family !== "guide") lang.reveals.unshift(HEADING);

// The resting state for each property a reveal starts from.
const REST: Record<string, string | number> = {
  opacity: 1, translate: "0 0", scale: "1", rotate: "0deg", filter: "blur(0px)",
  clipPath: "inset(-12% -4% -12% -4%)", transform: LIFT,
};

export default function Motion3D() {
  const pathname = usePathname();

  useEffect(() => {
    const family = motionFamily(pathname);
    document.documentElement.dataset.motion = family;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { reveals, easing, stagger } = LANGUAGES[family];
    const animations = new Map<Element, Animation>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        animations.get(e.target)?.play();
        observer.unobserve(e.target);
      }
    // Plays once an element is about 12% of the screen above the bottom edge. Only vertical position counts: items in
    // a sideways-scrolling row and empty (zero-height) elements still play. Anything scrolled past in one jump counts as seen.
    }, { rootMargin: "100000px 100000px -12% 100000px" });
    const scan = () => {
      for (const { sel: selector, from, to: target, ms: duration } of reveals) {
        const scoped = selector.split(", ").flatMap((s) => [`#main ${s}`, `body > footer ${s}`]).join(", ");
        document.querySelectorAll(scoped).forEach((el) => {
          // Only what starts below the screen is animated, so nothing already visible flickers.
          const top = el.getBoundingClientRect().top;
          if (animations.has(el) || el.closest(".ref-home, .page-hero, details > :not(summary), [data-own], .fl-steps > li") || top < innerHeight) return;
          // the last rows of the page (the footer's bottom bar) can never rise above the trigger line: leave them still
          if (top + scrollY > document.documentElement.scrollHeight - innerHeight * 0.14) return;
          // items in a sideways-scrolling row are clipped by it and might never count as seen: leave them still
          const row = el.parentElement;
          if (row && getComputedStyle(row).overflowX !== "visible") return;
          const index = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
          const to = { ...Object.fromEntries(Object.keys(from).map((k) => [k, REST[k]])), ...target };
          const a = el.animate([from, to], {
            duration, delay: (index % 6) * stagger, easing, fill: "backwards",
          });
          a.pause();
          animations.set(el, a);
          observer.observe(el);
        });
      }
    };
    scan();
    // content added after load (client lists, offers, answers) is picked up too
    const main = document.getElementById("main");
    let queued = 0;
    const watcher = new MutationObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(scan); });
    if (main) watcher.observe(main, { childList: true, subtree: true });
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(queued);
      observer.disconnect();
      animations.forEach((a) => a.cancel());
    };
  }, [pathname]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const press = (event: PointerEvent) => {
      const target = (event.target as Element).closest<HTMLElement>(".btn, .chip, .nav-cta, .nav-pill");
      target?.animate([{ scale: "0.94", boxShadow: "0 0 0 0 rgba(47,140,255,.55)" }, { scale: "1", boxShadow: "0 0 0 14px rgba(47,140,255,0)" }], { duration: 500, easing: "ease-out" });
    };
    document.addEventListener("pointerdown", press);
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => document.removeEventListener("pointerdown", press);

    let card: HTMLElement | null = null;
    let button: HTMLElement | null = null;
    // Universal card layer (src/components/luxe/luxe-global.css): the tilt follows the pointer through a damped
    // spring, the card lifts (.lxc.is-hot), and an overlay adds a light on the border and a sheen sweep.
    type Spring = { x: number; y: number; vx: number; vy: number; tx: number; ty: number };
    const springs = new Map<HTMLElement, Spring>();
    let frame = 0, last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      springs.forEach((s, el) => {
        // stiffness 170, damping 20: settles in about 0.4s with a hint of overshoot
        s.vx += ((s.tx - s.x) * 170 - s.vx * 20) * dt; s.x += s.vx * dt;
        s.vy += ((s.ty - s.y) * 170 - s.vy * 20) * dt; s.y += s.vy * dt;
        el.style.setProperty("--rx", `${s.x.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${s.y.toFixed(2)}deg`);
        const still = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.02;
        if (still && el !== card && s.tx === 0 && s.ty === 0) {
          springs.delete(el);
          for (const p of ["--rx", "--ry"]) el.style.removeProperty(p);
          el.classList.remove("lxc");
        }
      });
      frame = springs.size ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const enter = (el: HTMLElement) => {
      if (!el.querySelector(":scope > .lxc-fx")) {
        const fx = document.createElement("span");
        fx.className = "lxc-fx";
        fx.setAttribute("aria-hidden", "true");
        // cards that already draw a light on their border keep theirs; the overlay then adds only the sheen
        if (getComputedStyle(el, "::before").backgroundImage.includes("radial-gradient")) fx.classList.add("no-spot");
        if (getComputedStyle(el).position === "static") el.style.position = "relative";
        el.append(fx);
      }
      el.classList.add("lxc", "is-hot");
      if (!springs.has(el)) springs.set(el, { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
    };
    const leave = (el: HTMLElement) => {
      el.classList.remove("is-hot");
      const s = springs.get(el);
      if (s) { s.tx = 0; s.ty = 0; kick(); }
      for (const p of ["--px", "--py"]) el.style.removeProperty(p);
    };
    const reset = () => {
      if (card) leave(card);
      button?.style.removeProperty("translate");
      card = button = null;
    };
    const offset = (el: HTMLElement, event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return [(event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5];
    };
    const move = (event: PointerEvent) => {
      const target = event.target as Element;
      const nextCard = target.closest<HTMLElement>(FX);
      const nextButton = target.closest<HTMLElement>("#main .btn, .nav-cta");
      if (nextCard !== card || nextButton !== button) reset();
      card = nextCard;
      button = nextButton;
      if (card) {
        const [x, y] = offset(card, event);
        enter(card);
        const s = springs.get(card)!;
        s.tx = -y * 9; s.ty = x * 9;
        kick();
        card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--px", x.toFixed(3));
        card.style.setProperty("--py", y.toFixed(3));
      }
      if (button) {
        const [x, y] = offset(button, event);
        button.style.translate = `${(x * 10).toFixed(1)}px ${(y * 8).toFixed(1)}px`;
      }
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      reset();
      cancelAnimationFrame(frame);
      springs.forEach((_, el) => { el.classList.remove("lxc", "is-hot"); for (const p of ["--rx", "--ry"]) el.style.removeProperty(p); });
      springs.clear();
    };
  }, []);

  return null;
}
