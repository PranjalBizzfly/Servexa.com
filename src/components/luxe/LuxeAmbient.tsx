"use client";
import { useEffect, useRef } from "react";

/*
 * Ambient layer behind the home page's first sections: four drifting gradient orbs (CSS, transform only) and a
 * canvas of slow light specks that lean towards the mouse. The layer is position: fixed and clipped by .lx, so it
 * reads as a window onto a moving background. The canvas stops while .lx is off screen or the tab is hidden; with
 * reduced motion one still frame is drawn.
 */
type Speck = { x: number; y: number; bx: number; by: number; vx: number; vy: number; r: number; a: number; ph: number; tw: number; s: number };

export default function LuxeAmbient() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cvs = ref.current!;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const root = document.documentElement;
    const host = cvs.closest(".lx") as HTMLElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, raf = 0, last = 0, visible = true;
    let sprites: HTMLCanvasElement[] = [];
    const parts: Speck[] = [];
    const mouse = { x: -9999, y: -9999, on: false };

    const makeSprites = () => {
      const dark = root.dataset.theme === "dark";
      const colors = dark ? [[165, 243, 252], [147, 197, 253], [196, 181, 253]] : [[22, 119, 232], [79, 70, 229], [8, 145, 178]];
      sprites = colors.map(([r, g, b]) => {
        const s = document.createElement("canvas");
        s.width = s.height = 48;
        const c = s.getContext("2d")!;
        const gr = c.createRadialGradient(24, 24, 0, 24, 24, 24);
        gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
        gr.addColorStop(0.25, `rgba(${r},${g},${b},.55)`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        c.fillStyle = gr;
        c.fillRect(0, 0, 48, 48);
        return s;
      });
    };
    const spawn = (): Speck => {
      const a = Math.random() * Math.PI * 2, sp = 0.04 + Math.random() * 0.14;
      return { x: Math.random() * innerWidth, y: Math.random() * innerHeight, bx: Math.cos(a) * sp, by: Math.sin(a) * sp, vx: 0, vy: 0, r: 0.8 + Math.random() * 1.9, a: 0.25 + Math.random() * 0.55, ph: Math.random() * 6.28, tw: 0.6 + Math.random() * 1.4, s: (Math.random() * 3) | 0 };
    };
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = W < 700 ? 34 : W < 1200 ? 56 : 76;
      while (parts.length < want) parts.push(spawn());
      parts.length = want;
    };
    const draw = (now: number, dt: number) => {
      ctx.clearRect(0, 0, W, H);
      const light = root.dataset.theme !== "dark", R = 190;
      for (const p of parts) {
        if (dt) {
          if (mouse.on) {
            const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
            if (d < R && d > 1) { const f = (1 - d / R) * 0.045; p.vx += (dx / d) * f * dt; p.vy += (dy / d) * f * dt; }
          }
          const damp = Math.pow(0.96, dt);
          p.vx *= damp; p.vy *= damp;
          p.x += (p.bx + p.vx) * dt; p.y += (p.by + p.vy) * dt;
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
        }
        const tw = 0.55 + 0.45 * Math.sin(now * 0.001 * p.tw + p.ph), sz = p.r * 9;
        ctx.globalAlpha = p.a * tw * (light ? 0.5 : 1);
        ctx.drawImage(sprites[p.s], p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      draw(now, dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && visible && !reduce.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    makeSprites();
    size();
    if (reduce.matches) draw(performance.now(), 0); else start();

    const onResize = () => { size(); if (!raf) draw(performance.now(), 0); };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse"; };
    const onVis = () => (document.hidden ? stop() : start());
    addEventListener("resize", onResize);
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    // the theme toggle flips <html data-theme>: recolour the specks
    const mo = new MutationObserver(() => { makeSprites(); if (!raf) draw(performance.now(), 0); });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    // only run while the luxe block is on screen
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; host.classList.toggle("lx-off", !visible); if (visible) start(); else stop(); });
    io.observe(host);
    return () => {
      stop(); io.disconnect(); mo.disconnect();
      removeEventListener("resize", onResize); removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="lx-ambient" aria-hidden="true">
      <span className="lx-orb o1" /><span className="lx-orb o2" /><span className="lx-orb o3" /><span className="lx-orb o4" />
      <canvas ref={ref} className="lx-specks" />
    </div>
  );
}
