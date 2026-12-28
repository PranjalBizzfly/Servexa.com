"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// The theme lives on <html data-theme>. The homepage wrapper has its own data-theme, so keep it in step.
function syncHome() {
  const theme = document.documentElement.dataset.theme ?? "light";
  document.querySelectorAll(".ref-home").forEach((el) => el.setAttribute("data-theme", theme));
  // The homepage sections are styled by data-lp-theme, which the captured markup fixes to "light".
  document.querySelectorAll(".ref-home [data-lp-theme]").forEach((el) => el.setAttribute("data-lp-theme", theme));
}

export default function ThemeToggle() {
  const pathname = usePathname();
  useEffect(syncHome, [pathname]);

  function apply() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    syncHome();
  }

  // The new theme grows as a circle from the toggle (luxe-global.css), where the browser supports view transitions.
  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    root.style.setProperty("--tx", `${x}px`);
    root.style.setProperty("--ty", `${y}px`);
    root.style.setProperty("--tr", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    document.startViewTransition(apply);
  }

  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark theme" className="nav-pill w-[42px]">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" /></svg>
    </button>
  );
}
