"use client";
import { useEffect, useRef } from "react";

/**
 * Signature WebGL layer behind the hero circuit board (HeroStage). Points of light enter from the left, pass through
 * each incoming ticket tile, converge on the Frubia core engine and fan out to the four team tiles: the product's
 * own story (requests in, routed out). Node positions are measured from the board's tiles, so the light follows the
 * board as it floats, tilts and resizes. All motion is computed on the GPU in the vertex shader.
 *
 * Not mounted at all with reduced motion; paused off screen and in hidden tabs; fewer points on small screens.
 */

const VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uSize;
  uniform vec2 uMouse;
  uniform float uDpr;
  uniform vec2 uHub;
  uniform vec2 uIn[3];
  uniform vec2 uOut[4];
  attribute vec4 aSeed;   // x: ticket lane, y: team lane, z: phase, w: speed
  attribute float aJit;   // sideways spread, -1..1
  varying float vGlow;
  varying float vFade;

  vec2 pick3(float i) { return i < .5 ? uIn[0] : (i < 1.5 ? uIn[1] : uIn[2]); }
  vec2 pick4(float i) { return i < .5 ? uOut[0] : (i < 1.5 ? uOut[1] : (i < 2.5 ? uOut[2] : uOut[3])); }

  // a soft S-curve between two nodes, bending sideways in the middle
  vec2 leg(vec2 a, vec2 b, float s, float bend) {
    vec2 d = b - a;
    vec2 n = normalize(vec2(-d.y, d.x) + 1e-5);
    float e = s * s * (3.0 - 2.0 * s);
    return mix(a, b, e) + n * sin(s * 3.14159) * bend;
  }

  void main() {
    vec2 ticket = pick3(aSeed.x);
    vec2 team = pick4(aSeed.y);
    vec2 start = vec2(-uSize.x * .04, ticket.y + aJit * 26.0);
    float t = fract(aSeed.z + uTime * aSeed.w);
    vec2 p;
    if (t < .28)      p = leg(start, ticket, t / .28, aJit * 14.0);
    else if (t < .6)  p = leg(ticket, uHub, (t - .28) / .32, aJit * 22.0);
    else              p = leg(uHub, team, (t - .6) / .4, aJit * 18.0);

    // depth: near points drift more with the pointer
    float depth = .4 + fract(aSeed.z * 7.31) * .6;
    p += uMouse * 14.0 * depth;

    float dHub = length(p - uHub);
    vGlow = exp(-dHub * dHub / 2600.0);
    vFade = smoothstep(0.0, .06, t) * (1.0 - smoothstep(.93, 1.0, t));

    vec2 clip = vec2(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0);
    gl_Position = vec4(clip, 0.0, 1.0);
    gl_PointSize = (2.2 + depth * 2.6 + vGlow * 5.0) * uDpr;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  uniform float uAlpha;
  varying float vGlow;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d);
    gl_FragColor = vec4(mix(uColor, uHot, vGlow), a * a * vFade * uAlpha * (.55 + vGlow * .6));
  }
`;

export default function HeroFlow() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let dispose = () => {};

    import("three").then((THREE) => {
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: the board alone is still complete
      }
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      el.appendChild(renderer.domElement);

      const small = matchMedia("(max-width: 767px)").matches;
      const count = small ? 420 : 1100;
      const seeds = new Float32Array(count * 4);
      const jit = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        seeds.set([Math.floor(Math.random() * 3), Math.floor(Math.random() * 4), Math.random(), 0.045 + Math.random() * 0.05], i * 4);
        jit[i] = (Math.random() * 2 - 1) * Math.random();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
      geo.setAttribute("aJit", new THREE.BufferAttribute(jit, 1));

      const uniforms = {
        uTime: { value: 0 },
        uSize: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uDpr: { value: dpr },
        uHub: { value: new THREE.Vector2(0, 0) },
        uIn: { value: [0, 1, 2].map(() => new THREE.Vector2()) },
        uOut: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) },
        uColor: { value: new THREE.Color() },
        uHot: { value: new THREE.Color() },
        uAlpha: { value: 1 },
      };
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthTest: false, depthWrite: false });
      const scene = new THREE.Scene();
      scene.add(new THREE.Points(geo, mat));
      const camera = new THREE.Camera();

      // Dark: additive light. Light: deep blue ink with normal blending (additive light vanishes on white).
      const theme = () => {
        const dark = document.documentElement.dataset.theme === "dark";
        mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
        uniforms.uColor.value.set(dark ? "#3f8ff0" : "#1677e8");
        uniforms.uHot.value.set(dark ? "#cfe6ff" : "#0b4fa0");
        uniforms.uAlpha.value = dark ? 0.95 : 0.6;
        mat.needsUpdate = true;
      };
      theme();
      const themeWatch = new MutationObserver(theme);
      themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      // Node positions, measured from the board's tiles (relative to this layer).
      const centre = (sel: string) => [...(el.parentElement?.querySelectorAll<HTMLElement>(sel) ?? [])].map((n) => {
        const r = n.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      });
      const measure = () => {
        const box = el.getBoundingClientRect();
        if (!box.width) return;
        uniforms.uSize.value.set(box.width, box.height);
        renderer.setSize(box.width, box.height, false);
        const hub = centre(".hx-hub")[0];
        const tickets = centre(".hx-ticket");
        const teams = centre(".hx-team");
        if (!hub || tickets.length < 3 || teams.length < 4) return;
        uniforms.uHub.value.set(hub[0] - box.left, hub[1] - box.top);
        tickets.slice(0, 3).forEach(([x, y], i) => uniforms.uIn.value[i].set(x - box.left, y - box.top));
        teams.slice(0, 4).forEach(([x, y], i) => uniforms.uOut.value[i].set(x - box.left, y - box.top));
      };
      measure();
      const resize = new ResizeObserver(measure);
      resize.observe(el);

      // Pointer: eased toward the target, -0.5..0.5 of the layer.
      const target = new THREE.Vector2();
      const onMove = (e: PointerEvent) => {
        const box = el.getBoundingClientRect();
        target.set((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
      };
      addEventListener("pointermove", onMove, { passive: true });

      let raf = 0;
      let visible = false;
      let last = -1;
      let lastMeasure = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (last < 0) last = now;
        uniforms.uTime.value += Math.min(now - last, 50) / 1000;
        last = now;
        // the board floats and tilts: re-measure its tiles a few times a second
        if (now - lastMeasure > 250) { measure(); lastMeasure = now; }
        uniforms.uMouse.value.lerp(target, 0.06);
        renderer.render(scene, camera);
      };
      const run = () => {
        const go = visible && !document.hidden;
        if (go && !raf) { last = -1; raf = requestAnimationFrame(frame); }
        if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
      seen.observe(el);
      document.addEventListener("visibilitychange", run);
      el.dataset.ready = "1";

      dispose = () => {
        cancelAnimationFrame(raf);
        seen.disconnect();
        resize.disconnect();
        themeWatch.disconnect();
        removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", run);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return <div ref={host} className="hx-flow" />;
}
