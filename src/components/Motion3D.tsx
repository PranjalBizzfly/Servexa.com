"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Scroll reveals, pointer tilt, magnetic buttons and click feedback.
// Content stays visible without JavaScript or with reduced motion.
// The copied homepage sections (.ref-home) keep their own animations.

// Each kind of element arrives differently. Individual transform properties leave hover transforms free.
const REVEALS: [string, Keyframe, number][] = [
  [".card", { opacity: 0, translate: "0 48px", scale: "0.94" }, 800],
  ["h1, h2", { opacity: 0, translate: "-36px 0", filter: "blur(8px)" }, 900],
  ["h3", { opacity: 0, translate: "-16px 0" }, 600],
  ["p, dd, dt", { opacity: 0, translate: "0 18px" }, 700],
  ["li:not(.card)", { opacity: 0, translate: "14px 0" }, 550],
  [".btn, .chip, .eyebrow", { opacity: 0, scale: "0.85" }, 500],
  [".icon-chip", { opacity: 0, rotate: "-35deg", scale: "0.5" }, 700],
  ["details, table, input, textarea, label", { opacity: 0, translate: "0 22px" }, 600],
  [".bands > section", { opacity: 0, translate: "0 40px", scale: "0.98" }, 800],
];

export default function Motion3D() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = new Map<Element, Animation>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        animations.get(e.target)?.play();
        observer.unobserve(e.target);
      }
    }, { rootMargin: "100000px 0px 0px 0px" }); // anything scrolled past in one jump counts as seen
    const scan = () => {
      for (const [selector, from, duration] of REVEALS) {
        const scoped = selector.split(", ").flatMap((s) => [`#main ${s}`, `body > footer ${s}`]).join(", ");
        document.querySelectorAll(scoped).forEach((el) => {
          // Only what starts below the screen is animated, so nothing already visible flickers.
          if (animations.has(el) || el.closest(".ref-home, .page-hero, details > :not(summary)") || el.getBoundingClientRect().top < innerHeight) return;
          const index = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
          const a = el.animate([from, { opacity: 1, translate: "0 0", scale: "1", rotate: "0deg", ...(from.filter ? { filter: "blur(0px)" } : {}) }], {
            duration, delay: (index % 6) * 80, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards",
          });
          a.pause();
          animations.set(el, a);
          observer.observe(el);
        });
      }
    };
    scan();
    return () => {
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
    const reset = () => {
      card?.style.removeProperty("--rx");
      card?.style.removeProperty("--ry");
      button?.style.removeProperty("translate");
      card = button = null;
    };
    const offset = (el: HTMLElement, event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return [(event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5];
    };
    const move = (event: PointerEvent) => {
      const target = event.target as Element;
      const nextCard = target.closest<HTMLElement>(".card:not(form)");
      const nextButton = target.closest<HTMLElement>("#main .btn, .nav-cta");
      if (nextCard !== card || nextButton !== button) reset();
      card = nextCard;
      button = nextButton;
      if (card) {
        const [x, y] = offset(card, event);
        card.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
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
    };
  }, []);

  return null;
}
