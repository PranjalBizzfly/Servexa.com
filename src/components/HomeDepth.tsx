"use client";
import { useEffect } from "react";

// Gives the panels in every copied homepage section real depth. The copied components use their own class
// names, so panels are recognised by how they look: a rounded box with a border or shadow.
export default function HomeDepth() {
  useEffect(() => {
    const isPanel = (el: HTMLElement) => {
      if (el.offsetWidth < 150 || el.offsetHeight < 60 || el.offsetHeight > 900) return false;
      const s = getComputedStyle(el);
      return parseFloat(s.borderTopLeftRadius) >= 10 && s.position !== "fixed" && (parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none");
    };
    const tag = () => {
      document.querySelectorAll<HTMLElement>(".ref-home section div, .ref-home section li, .ref-home section article").forEach((el) => {
        if (!el.dataset.depth && !el.closest("[data-depth]") && isPanel(el)) el.dataset.depth = "true";
      });
    };
    tag();
    // the sections swap content while they animate, so look again from time to time
    const timer = setInterval(tag, 2000);

    const tilt = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    let current: HTMLElement | null = null;
    const reset = () => {
      current?.style.removeProperty("transform");
      current = null;
    };
    const move = (event: PointerEvent) => {
      const panel = (event.target as Element).closest<HTMLElement>(".ref-home [data-depth]");
      if (panel !== current) reset();
      // leave panels that already carry their own transform alone
      if (!panel || (panel !== current && getComputedStyle(panel).transform !== "none")) return;
      current = panel;
      const box = panel.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      const max = box.width > 600 ? 4 : 10; // wide panels tilt less
      panel.style.transform = `perspective(1100px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(14px)`;
    };
    if (tilt) document.addEventListener("pointermove", move, { passive: true });
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointermove", move);
      reset();
    };
  }, []);

  return null;
}
