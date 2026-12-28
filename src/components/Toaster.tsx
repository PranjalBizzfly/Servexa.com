"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { TOAST_EVENT, type Toast } from "@/lib/toast";
import "./toaster.css";

type Item = Toast & { id: number; leaving?: boolean };
const LIFE = 4500;
const OUT = 260;

/** Top-right notifications, below the header so they never cover it. Auto-dismiss after 4.5 s (paused on hover or focus). */
export default function Toaster() {
  const [items, setItems] = useState<Item[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), OUT);
  }, []);

  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<Toast>).detail;
      if (!t?.title) return;
      const id = next.current++;
      // The newest on top; at most three at once.
      setItems((xs) => [{ ...t, id }, ...xs].slice(0, 3));
    };
    window.addEventListener(TOAST_EVENT, on);
    return () => window.removeEventListener(TOAST_EVENT, on);
  }, []);

  return (
    <div className="tst-stack" aria-live="polite">
      {items.map((t) => <One key={t.id} t={t} onClose={() => dismiss(t.id)} />)}
    </div>
  );
}

function One({ t, onClose }: { t: Item; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || t.leaving) return;
    const timer = setTimeout(onClose, LIFE);
    return () => clearTimeout(timer);
  }, [paused, t.leaving, onClose]);
  return (
    <div
      role={t.kind === "error" ? "alert" : "status"}
      className={`tst tst-${t.kind} ${t.leaving ? "is-leaving" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="tst-ic" aria-hidden="true">
        {t.kind === "success" ? (
          <svg viewBox="0 0 24 24" fill="none"><circle className="tst-ring" cx="12" cy="12" r="10" /><path className="tst-tick" d="m7.5 12.5 3 3 6-6.5" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
        )}
      </span>
      <div className="tst-body">
        <p className="tst-title">{t.title}</p>
        {t.text && <p className="tst-text">{t.text}</p>}
      </div>
      <button type="button" className="tst-x" onClick={onClose} aria-label="Close notification">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      {!t.leaving && <span className="tst-bar" style={{ animationDuration: `${LIFE}ms`, animationPlayState: paused ? "paused" : "running" }} aria-hidden="true" />}
    </div>
  );
}
