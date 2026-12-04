"use client";
import { useEffect } from "react";

/** A light that follows the mouse across cards on pages that render this (styles in launch.css). */
export default function PointerGlow() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const card = e.pointerType === "mouse" && e.target instanceof Element ? e.target.closest<HTMLElement>(".card") : null;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${e.clientX - box.left}px`);
      card.style.setProperty("--gy", `${e.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return <span className="pointer-glow" hidden />;
}
