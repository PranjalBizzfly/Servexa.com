"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Sections with a signature entrance of their own carry data-own="<kind>" (the site-wide reveal in Motion3D skips them).
 * This marks each one data-in once it scrolls into view, which starts its animation in showcase.css.
 * Without JavaScript nothing is hidden (the waiting state needs html.own-js); under reduced motion everything is
 * marked at once and showcase.css turns the motion off.
 */
export default function OwnMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("own-js");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        (e.target as HTMLElement).dataset.in = "1";
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -15% 0px" },
    );
    const scan = () => document.querySelectorAll<HTMLElement>("[data-own]:not([data-in])").forEach((el) => {
      if (reduce) el.dataset.in = "1";
      else io.observe(el);
    });
    scan();
    // content that arrives later (client components) is picked up too
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);
  return null;
}
