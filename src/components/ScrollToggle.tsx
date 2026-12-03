"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

/** Floating button: goes down from the top half of a page, up from the bottom half. */
export default function ScrollToggle() {
  const [up, setUp] = useState(false);

  useEffect(() => {
    const onScroll = () => setUp(window.scrollY > (document.documentElement.scrollHeight - window.innerHeight) / 2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={up ? "Scroll to top" : "Scroll to bottom"}
      onClick={() => window.scrollTo({ top: up ? 0 : document.documentElement.scrollHeight })}
      className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-navy text-white shadow-xl"
    >
      <Icon name="chevron" className={`h-5 w-5 ${up ? "rotate-180" : ""}`} />
    </button>
  );
}
