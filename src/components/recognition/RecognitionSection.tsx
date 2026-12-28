"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Section wrapper: eyebrow, heading, intro, hairline divider and alternating surface.
 * A section that starts below the screen waits (data-reveal="wait") and is revealed when it scrolls in;
 * without JavaScript, or under reduced motion, everything stays visible.
 */
export function RecognitionSection({ id, eyebrow, title, intro, tone = "plain", children }: { id: string; eyebrow?: string; title: string; intro?: string; tone?: "plain" | "alt"; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < innerHeight * 0.88) return;
    el.dataset.reveal = "wait";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.reveal = "in";
      io.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} className={`rc-section rc-tone-${tone} scroll-mt-24`} aria-labelledby={`${id}-h`}>
      <div className="rc-wrap">
        <header className="rc-section-head">
          {eyebrow && <p className="rc-eyebrow"><span aria-hidden="true" />{eyebrow}</p>}
          <h2 id={`${id}-h`}>{title}</h2>
          {intro && <p className="rc-intro">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
