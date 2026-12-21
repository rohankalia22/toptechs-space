"use client";

import { useEffect, useRef } from "react";

/**
 * Celestial chart backdrop — fine star dots with faint constellation chains,
 * drawn in ink so it reads as an engraved star atlas on paper (and as a real
 * night sky once the viewer's OS is in dark mode).
 *
 * Cheap by design: seeded layout, ~30fps, DPR capped, paused when the tab is
 * hidden, and a single static frame for reduced-motion visitors.
 */
export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    type Star = { x: number; y: number; r: number; a: number; tw: number; vx: number; vy: number };
    let stars: Star[] = [];
    let links: [Star, Star][] = [];
    let W = 0;
    let H = 0;
    let raf: number | null = null;
    let last = 0;

    // seeded so the sky is identical on every load
    let seed = 20260805;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    function size() {
      seed = 20260805;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas!.width = Math.floor(W * dpr);
      canvas!.height = Math.floor(H * dpr);
      canvas!.style.width = W + "px";
      canvas!.style.height = H + "px";
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = [];
      links = [];
      const n = Math.max(24, Math.round((W * H) / 6400));
      for (let i = 0; i < n; i++) {
        const r = rng() < 0.12 ? 1.7 : rng() < 0.45 ? 1.15 : 0.75;
        stars.push({
          x: rng() * W,
          y: rng() * H,
          r,
          a: 0.22 + rng() * 0.55,
          tw: rng() * 6.28,
          // Nearer (bigger) stars drift fastest — a slow parallax, a few
          // pixels a minute, so the sky feels alive without being noticed.
          vx: -(0.10 + r * 0.10),
          vy: (rng() - 0.5) * 0.05,
        });
      }

      // Constellations: greedy nearest-neighbour chains from a few anchors —
      // chaining is what makes them read as charted figures.
      const maxD = Math.min(210, W * 0.2);
      const bright = stars.filter((s) => s.r > 1);
      const used = new Set<Star>();
      [0.18, 0.52, 0.84].forEach((fx) => {
        const ax = W * fx;
        const ay = H * (0.15 + 0.6 * rng());
        let cur: Star | null = null;
        let cd = Infinity;
        for (const s of bright) {
          if (used.has(s)) continue;
          const d = Math.hypot(s.x - ax, s.y - ay);
          if (d < cd) { cd = d; cur = s; }
        }
        if (!cur) return;
        used.add(cur);
        for (let step = 0; step < 4; step++) {
          let nxt: Star | null = null;
          let nd = Infinity;
          for (const q of bright) {
            if (used.has(q)) continue;
            const d = Math.hypot(cur!.x - q.x, cur!.y - q.y);
            if (d < nd) { nd = d; nxt = q; }
          }
          if (!nxt || nd > maxD) break;
          links.push([cur!, nxt]);
          used.add(nxt);
          cur = nxt;
        }
      });

      // A charted figure has to hold its shape, so every star in a chain
      // inherits the anchor's velocity — otherwise the constellations would
      // slowly stretch apart as the faster stars pulled ahead.
      for (const [a, b] of links) {
        b.vx = a.vx;
        b.vy = a.vy;
      }
    }

    function draw(t: number, dt = 1) {
      // Read the star colour as a bare "r, g, b" triplet. Reading a full
      // rgba() value would break: the CSS minifier rewrites it to an
      // 8-digit hex, which no colour-function regex would match — and the
      // silent fallback painted dark stars on the dark theme.
      const base =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--star-rgb")
          .trim() || "20, 19, 15";

      ctx!.clearRect(0, 0, W, H);

      // kept faint: this sits behind body copy on article pages
      ctx!.strokeStyle = `rgba(${base},0.075)`;
      ctx!.lineWidth = 1;
      for (const [a, b] of links) {
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }

      for (const s of stars) {
        if (!reduced) {
          // drift, wrapping at the edges
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.x < -3) { s.x = W + 3; s.y = Math.random() * H; }
          if (s.y < -3) s.y = H + 3;
          else if (s.y > H + 3) s.y = -3;
        }
        const alpha = reduced
          ? s.a
          : s.a * (0.72 + 0.28 * Math.sin(t * 0.0006 + s.tw));
        ctx!.fillStyle = `rgba(${base},${alpha.toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx!.fill();
      }
    }

    function loop(now: number) {
      raf = null;
      if (document.hidden) return;
      if (now - last >= 1000 / 30) {
        // frames-worth of drift, clamped so a stalled tab can't jump
        const dt = Math.min(3, (now - last) / (1000 / 30));
        last = now;
        draw(now, dt);
      }
      raf = requestAnimationFrame(loop);
    }

    size();
    if (reduced) {
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    let rsz: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(rsz);
      rsz = setTimeout(() => {
        size();
        if (reduced) draw(0);
      }, 150);
    };
    const onVis = () => {
      if (!document.hidden && !reduced && raf === null) {
        raf = requestAnimationFrame(loop);
      }
    };
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => draw(performance.now());

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    scheme.addEventListener?.("change", onScheme);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      clearTimeout(rsz);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      scheme.removeEventListener?.("change", onScheme);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}
