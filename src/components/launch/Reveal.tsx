"use client";

import { useEffect } from "react";

/**
 * Fade-and-rise on scroll for every [data-rv] element on the page (stagger with style --d, in ms).
 * Only elements still below the screen are hidden and wait; without JavaScript or under reduced motion
 * everything stays visible.
 */
export default function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        (e.target as HTMLElement).dataset.rv = "in";
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-rv]").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
      el.dataset.rv = "wait";
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
