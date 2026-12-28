"use client";
import { useEffect, useRef } from "react";

/*
 * The header's liquid underline. It rests under the current tab and slides to whichever tab the pointer (or keyboard
 * focus) is on, leaning slightly towards the cursor. Its two edges are separate springs and the leading one is
 * stiffer, so the bar stretches while it travels and settles when it arrives. With reduced motion it jumps.
 * Rendered inside the main <nav>; `current` re-places it when the page changes.
 */
export default function NavInk({ current }: { current: string | null }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ink = ref.current!;
    const nav = ink.parentElement!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const edge = { l: { x: 0, v: 0, t: 0 }, r: { x: 0, v: 0, t: 0 } };
    let raf = 0, last = 0, placed = false, pointerX: number | null = null, hoverEl: HTMLElement | null = null;
    nav.classList.add("has-ink");

    const rest = () => nav.querySelector<HTMLElement>(".nav-link[aria-current]");
    const draw = () => { ink.style.transform = `translateX(${edge.l.x.toFixed(2)}px) scaleX(${(Math.max(4, edge.r.x - edge.l.x) / 100).toFixed(4)})`; };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const right = edge.r.t > edge.r.x;
      for (const k of ["l", "r"] as const) {
        const e = edge[k], lead = (k === "r") === right;
        const stiff = lead ? 520 : 230, damp = lead ? 38 : 26;
        e.v += (stiff * (e.t - e.x) - damp * e.v) * dt;
        e.x += e.v * dt;
      }
      draw();
      const settled = Math.abs(edge.l.t - edge.l.x) + Math.abs(edge.r.t - edge.r.x) + Math.abs(edge.l.v) + Math.abs(edge.r.v) < 0.3;
      raf = settled ? 0 : requestAnimationFrame(step);
    };
    const to = (el: HTMLElement | null) => {
      if (!el || !nav.offsetParent) { ink.classList.remove("on"); return; }
      const nb = nav.getBoundingClientRect(), b = el.getBoundingClientRect();
      let l = b.left - nb.left + 12, r = b.right - nb.left - 12;
      if (pointerX !== null && el === hoverEl) { const off = (pointerX - nb.left - (l + r) / 2) * 0.12; l += off; r += off; }
      edge.l.t = l; edge.r.t = r;
      ink.classList.add("on");
      if (!placed || reduce) { edge.l.x = l; edge.r.x = r; edge.l.v = edge.r.v = 0; placed = true; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const place = () => { placed = false; to(rest()); };

    const move = (e: PointerEvent) => {
      const link = (e.target as Element).closest<HTMLElement>(".nav-link");
      pointerX = e.clientX;
      if (link) { hoverEl = link; to(link); }
    };
    const leave = () => { pointerX = null; hoverEl = null; to(rest()); };
    const focus = (e: FocusEvent) => { const l = (e.target as Element).closest<HTMLElement>(".nav-link"); if (l) to(l); };
    nav.addEventListener("pointermove", move);
    nav.addEventListener("pointerleave", leave);
    nav.addEventListener("focusin", focus);
    nav.addEventListener("focusout", leave);
    const ro = new ResizeObserver(place);
    ro.observe(nav);
    document.fonts?.ready.then(place);
    place();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      nav.removeEventListener("pointermove", move);
      nav.removeEventListener("pointerleave", leave);
      nav.removeEventListener("focusin", focus);
      nav.removeEventListener("focusout", leave);
    };
  }, [current]);

  return <span ref={ref} className="nav-ink" aria-hidden="true" />;
}
