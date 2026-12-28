"use client";
import { useEffect, useState } from "react";

/**
 * How far floating buttons must rise so they never cover an element marked data-float-avoid
 * (the footer's bottom bar, the landing page's sticky bar) while it is on screen.
 */
export function useFloatLift(onUpdate?: () => void) {
  const [lift, setLift] = useState(0);
  useEffect(() => {
    const update = () => {
      let l = 0;
      document.querySelectorAll<HTMLElement>("[data-float-avoid]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height && r.top < innerHeight && r.bottom > 0) l = Math.max(l, innerHeight - r.top);
      });
      setLift(Math.round(l));
      onUpdate?.();
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); ro.disconnect(); };
  }, [onUpdate]);
  return lift;
}
