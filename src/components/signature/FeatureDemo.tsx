"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import "./lux3d.css";

/*
 * Features hub, "flip and depth showcase": a plain click on a feature card zooms it out of the grid into a spatial
 * modal (the panel flies from the card's own position with a slight 3D turn) that plays the card's micro-demo large
 * and on a loop, with Replay and a link to the feature page. Ctrl/Cmd-click, middle-click and no-JavaScript keep the
 * card's normal link. Esc, the close button or a click on the backdrop closes it.
 */
type Shown = { title: string; text: string; href: string; demo: string; from: DOMRect };

export default function FeatureDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const card = (e.target as Element).closest<HTMLAnchorElement>(".fx-grid .fx-card");
      if (!card) return;
      e.preventDefault();
      setShown({
        title: card.querySelector(".fx-title")?.textContent ?? "",
        text: card.querySelector(".fx-text")?.textContent ?? "",
        href: card.getAttribute("href") ?? "/features",
        demo: card.querySelector(".fm")?.outerHTML ?? "",
        from: card.getBoundingClientRect(),
      });
    };
    // capture phase: runs before the card's Next.js Link, which then sees defaultPrevented and does not navigate
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const d = dialog.current, p = panel.current;
    if (!shown || !d || !p) return;
    if (!d.open) d.showModal();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = p.getBoundingClientRect(), f = shown.from;
    const dx = f.left + f.width / 2 - (to.left + to.width / 2), dy = f.top + f.height / 2 - (to.top + to.height / 2);
    p.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${(f.width / to.width).toFixed(3)}) perspective(1200px) rotateY(0deg)`, opacity: 0.5 },
      { transform: "translate(0, 0) scale(1.02) perspective(1200px) rotateY(-8deg)", opacity: 1, offset: 0.6 },
      { transform: "translate(0, 0) scale(1) perspective(1200px) rotateY(0deg)", opacity: 1 },
    ], { duration: 620, easing: "cubic-bezier(.2, .8, .2, 1)" });
  }, [shown]);

  useEffect(() => {
    if (stage.current && shown) stage.current.innerHTML = shown.demo;
  }, [shown, run]);

  const close = () => {
    const d = dialog.current, p = panel.current;
    if (!d) return;
    const done = () => { d.close(); setShown(null); };
    if (!p || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    p.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "perspective(1200px) rotateX(8deg) scale(.94)" }], { duration: 220, easing: "ease-in" }).onfinish = done;
  };

  return (
    <dialog ref={dialog} className="fxd" aria-labelledby="fxd-h" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === dialog.current) close(); }}>
      {shown && (
        <div ref={panel} className="fxd-panel">
          <button type="button" className="fxd-x" aria-label="Close" onClick={close}><Icon name="close" className="h-5 w-5" /></button>
          <p className="fxd-k">Live Micro-Demo</p>
          <h2 id="fxd-h">{shown.title}</h2>
          <div className="fxd-stage" aria-hidden="true"><div ref={stage} className="fxd-demo" key={run} /></div>
          <p className="fxd-text">{shown.text}</p>
          <div className="fxd-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setRun((n) => n + 1)}>Replay</button>
            <Link href={shown.href} className="btn btn-primary" onClick={() => dialog.current?.close()}>Open Feature Page<Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
        </div>
      )}
    </dialog>
  );
}
