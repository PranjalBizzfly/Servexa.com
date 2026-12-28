"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Motion pieces the site-wide Motion3D does not provide. Pointer tilt, the cursor sheen values (--rx/--ry/--mx/--my/
// --px/--py) and magnetic buttons come from Motion3D for .dl-card and .dl-voucher (see FX there), so all pages share
// one pointer engine that is off on touch screens and with reduced motion. Only transform and opacity animate.

/**
 * A card with a headline on the front and the exact wording on the back. Press (click, tap, Enter or Space) to turn
 * it. Both faces stay in the document, so screen readers get the full text either way.
 */
export function FlipCard({ front, back, label, className = "" }: { front: ReactNode; back: ReactNode; label: string; className?: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={flipped}
      aria-label={`${label}: ${flipped ? "showing details, press to show the headline" : "press to show the details"}`}
      onClick={() => setFlipped((f) => !f)}
      className={`dl-flip ${flipped ? "is-flipped" : ""} ${className}`}
    >
      <span className="dl-flip-inner">
        <span className="dl-face dl-front">{front}</span>
        <span className="dl-face dl-back">{back}</span>
      </span>
    </button>
  );
}

/**
 * Scroll-scrubbed depth: sets --p (0..1) on the wrapper, and layers read it in CSS, so scrolling back reverses them.
 *   mode "enter" (default): 0 as the section enters at the bottom of the screen, 1 once its middle reaches the middle.
 *   mode "leave" (for the top of a page): 1 while it is fully on screen, falling to 0 as it scrolls off the top.
 * With reduced motion --p stays at 1 (the settled layout).
 */
export function ScrollDepth({ children, className = "", as: Tag = "div", mode = "enter" }: { children: ReactNode; className?: string; as?: "div" | "ol" | "ul"; mode?: "enter" | "leave" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--p", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = mode === "leave"
        ? 1 + r.top / r.height // r.top goes from 0 to -height as it scrolls off the top
        : (vh - r.top) / (vh / 2 + r.height / 2); // 0 at the bottom edge, 1 when the centre is at the centre
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); cancelAnimationFrame(raf); };
  }, [mode]);
  return (
    // data-own: Motion3D leaves everything inside alone, so the two never animate the same element
    <Tag ref={ref as never} data-own className={`dl-depth ${className}`}>{children}</Tag>
  );
}
