"use client";
import { useCallback, useState } from "react";
import { useFloatLift } from "./useFloatLift";
import Icon from "./Icon";

/**
 * Two floating buttons on the right of every page: Up scrolls smoothly to the top, Down to the bottom.
 * Each one is dimmed and disabled when the page is already there.
 * Elements marked data-float-avoid (the footer's bottom bar, the landing page's sticky bar) are never covered:
 * while one is on screen, the buttons sit just above it. The Ask Me Anything launcher sits above them.
 */
export default function ScrollToggle() {
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);
  const update = useCallback(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    setAtTop(scrollY < 8);
    setAtBottom(scrollY > max - 8);
  }, []);
  const lift = useFloatLift(update);

  const go = (top: number) => window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const btn = "scroll-btn grid h-10 w-10 place-items-center rounded-full bg-navy text-white shadow-xl sm:h-12 sm:w-12";

  return (
    <div className="fixed right-3 z-40 flex flex-col gap-2 sm:right-5 sm:gap-3" style={{ bottom: `calc(${lift}px + 0.75rem)` }}>
      <button type="button" aria-label="Scroll to top" title="Scroll to top" disabled={atTop} onClick={() => go(0)} className={btn}>
        <Icon name="chevron" className="h-5 w-5 rotate-180" />
      </button>
      <button type="button" aria-label="Scroll to bottom" title="Scroll to bottom" disabled={atBottom} onClick={() => go(document.documentElement.scrollHeight)} className={btn}>
        <Icon name="chevron" className="h-5 w-5" />
      </button>
    </div>
  );
}
