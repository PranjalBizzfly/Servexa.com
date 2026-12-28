"use client";
import { useEffect } from "react";
import "./signature.css";

/*
 * Product guide, "clarity and precision". Two quiet, exact effects and nothing bouncy:
 *  - the sidebar's active marker is one bar that glides straight to the hovered or focused topic and back to the
 *    current one (160ms, ease-out, no overshoot);
 *  - documentation callouts (.guide-callout) are highlighted line by line, left to right, as they come into view,
 *    like a reader's marker pen.
 * Without JavaScript the current topic keeps its normal highlight; with reduced motion the marker jumps and
 * callouts show their highlight at once.
 */
export default function GuideMotion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    document.querySelectorAll<HTMLElement>(".guide-side ol").forEach((list) => {
      const bar = document.createElement("span");
      bar.className = "gm-bar";
      bar.setAttribute("aria-hidden", "true");
      list.classList.add("has-gm");
      list.prepend(bar);
      const current = () => list.querySelector<HTMLElement>("a[aria-current='page']");
      const place = (a: HTMLElement | null, instant = false) => {
        if (!a) { bar.style.opacity = "0"; return; }
        const li = a.closest("li")!;
        bar.style.transition = instant || reduce ? "none" : "";
        bar.style.opacity = "1";
        bar.style.transform = `translateY(${li.offsetTop}px)`;
        bar.style.height = `${li.offsetHeight}px`;
      };
      place(current(), true);
      const over = (e: Event) => { const a = (e.target as Element).closest<HTMLElement>("a"); if (a && list.contains(a)) place(a); };
      const back = () => place(current());
      list.addEventListener("pointerover", over);
      list.addEventListener("focusin", over);
      list.addEventListener("pointerleave", back);
      list.addEventListener("focusout", back);
      const ro = new ResizeObserver(() => place(current(), true));
      ro.observe(list);
      cleanups.push(() => { list.removeEventListener("pointerover", over); list.removeEventListener("focusin", over); list.removeEventListener("pointerleave", back); list.removeEventListener("focusout", back); ro.disconnect(); bar.remove(); list.classList.remove("has-gm"); });
    });

    const callouts = document.querySelectorAll<HTMLElement>(".guide-callout");
    if (reduce || !("IntersectionObserver" in window)) callouts.forEach((c) => c.classList.add("is-marked"));
    else {
      callouts.forEach((c) => c.classList.add("is-armed"));
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-marked"); io.unobserve(e.target); }
      }), { rootMargin: "0px 0px -15% 0px" });
      callouts.forEach((c) => io.observe(c));
      cleanups.push(() => io.disconnect());
    }
    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}
