"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Decorative WebGL scene. three.js is loaded only when a scene mounts, and drawing stops while it is off screen.
export default function Scene3D({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let dispose = () => {};

    import("three").then((THREE) => {
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: the CSS background remains
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.z = 9;

      scene.add(new THREE.AmbientLight(0x8899bb, 0.7));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(3, 4, 5);
      const rim = new THREE.PointLight(0x2563eb, 60);
      rim.position.set(-4, -1, 2);
      scene.add(key, rim);

      const solid = new THREE.MeshStandardMaterial({ color: 0x1b2333, metalness: 0.85, roughness: 0.25, flatShading: true });
      const wire = new THREE.MeshBasicMaterial({ color: 0x4c9bff, wireframe: true, transparent: true, opacity: 0.28 });

      // Each page gets its own core shape.
      const seed = [...pathname].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
      const shapes = [
        () => new THREE.IcosahedronGeometry(1.35, 0),
        () => new THREE.TorusKnotGeometry(0.9, 0.28, 120, 16),
        () => new THREE.OctahedronGeometry(1.5, 0),
        () => new THREE.DodecahedronGeometry(1.35, 0),
        () => new THREE.TorusGeometry(1.15, 0.38, 16, 48),
        () => new THREE.BoxGeometry(1.8, 1.8, 1.8),
      ];
      const geometry = shapes[pathname === "/" ? 0 : seed % shapes.length]();
      const core = new THREE.Group();
      const shell = new THREE.Mesh(geometry, wire);
      shell.scale.setScalar(1.35);
      core.add(new THREE.Mesh(geometry, solid), shell);

      const ringGeometry = new THREE.TorusGeometry(2.6, 0.012, 8, 128);
      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x4c9bff, transparent: true, opacity: 0.5 });
      const rings = [1.2, -0.7].map((tilt) => {
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.set(tilt, tilt / 2, 0);
        return ring;
      });

      const cubeGeometry = new THREE.BoxGeometry(0.34, 0.34, 0.34);
      const cubes = Array.from({ length: 6 }, (_, i) => {
        const cube = new THREE.Mesh(cubeGeometry, solid);
        const angle = (i / 6) * Math.PI * 2 + (seed % 10) / 10;
        cube.position.set(Math.cos(angle) * 2.7, Math.sin(angle) * 2, Math.sin(angle * 2));
        return cube;
      });

      const points = new Float32Array(360 * 3).map(() => (Math.random() - 0.5) * 12);
      const dust = new THREE.BufferGeometry();
      dust.setAttribute("position", new THREE.BufferAttribute(points, 3));
      const dustMaterial = new THREE.PointsMaterial({ color: 0x9cc7ff, size: 0.025, transparent: true, opacity: 0.6 });
      const stars = new THREE.Points(dust, dustMaterial);

      const world = new THREE.Group();
      world.add(core, ...rings, ...cubes);
      scene.add(world, stars);

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pointer = { x: 0, y: 0 };
      let visible = false;
      let frame = 0;

      const draw = (time: number) => {
        const t = still ? 0 : time / 1000;
        core.rotation.set(t * 0.18 + 0.4, t * 0.25 + 0.5, 0);
        rings.forEach((r, i) => (r.rotation.z = t * (i ? -0.12 : 0.16)));
        cubes.forEach((c, i) => {
          c.rotation.set(t * 0.4 + i, t * 0.3 + i, 0);
          c.position.z = Math.sin(t * 0.8 + i) * 0.8;
        });
        stars.rotation.y = t * 0.02;
        world.rotation.y += (pointer.x * 0.45 - world.rotation.y) * 0.05;
        world.rotation.x += (pointer.y * 0.3 - world.rotation.x) * 0.05;
        world.position.y = -Math.min(scrollY / 900, 1) * 0.8; // parallax
        renderer.render(scene, camera);
      };
      const loop = (time: number) => {
        draw(time);
        frame = visible && !still ? requestAnimationFrame(loop) : 0;
      };
      const resize = () => {
        const { clientWidth: w, clientHeight: h } = el;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.position.z = w < h ? 11.5 : 9;
        camera.updateProjectionMatrix();
        draw(performance.now());
      };
      const move = (e: PointerEvent) => {
        pointer.x = e.clientX / innerWidth - 0.5;
        pointer.y = e.clientY / innerHeight - 0.5;
      };
      const sizes = new ResizeObserver(resize);
      const view = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(loop);
      });
      sizes.observe(el);
      view.observe(el);
      addEventListener("pointermove", move, { passive: true });
      el.dataset.ready = "true";

      // Light mode: pale glass solids and logo-blue lines on the light hero; Dark mode: dark metal with blue light.
      const paint = () => {
        const dark = document.documentElement.dataset.theme === "dark";
        solid.color.set(dark ? 0x1b2333 : 0xdce7fa);
        solid.metalness = dark ? 0.85 : 0.3;
        solid.roughness = dark ? 0.25 : 0.45;
        wire.color.set(dark ? 0x4c86f0 : 0x1d63dc);
        wire.opacity = dark ? 0.28 : 0.22;
        ringMaterial.color.set(dark ? 0x4c86f0 : 0x1d63dc);
        ringMaterial.opacity = dark ? 0.5 : 0.35;
        dustMaterial.color.set(dark ? 0x9dbcf5 : 0x1d63dc);
        dustMaterial.opacity = dark ? 0.6 : 0.35;
      };
      paint();
      const themeWatch = new MutationObserver(paint);
      themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      dispose = () => {
        cancelAnimationFrame(frame);
        sizes.disconnect();
        view.disconnect();
        themeWatch.disconnect();
        removeEventListener("pointermove", move);
        [geometry, ringGeometry, cubeGeometry, dust, solid, wire, ringMaterial, dustMaterial].forEach((x) => x.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        delete el.dataset.ready;
      };
    });

    return () => {
      cancelled = true;
      dispose();
    };
  }, [pathname]);

  return <div ref={host} aria-hidden="true" className={`scene3d ${className}`} />;
}
