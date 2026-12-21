"use client";

import { useEffect, useRef } from "react";

/**
 * Thin scroll-progress bar pinned to the top of article pages. Writes a CSS
 * custom property (--p) and lets CSS do the transform, so no React re-render
 * runs on scroll. Hidden entirely for reduced-motion users via CSS.
 */
export default function ReadProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let raf: number | null = null;

    const update = () => {
      raf = null;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      bar.style.setProperty("--p", String(p));
    };
    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div ref={barRef} className="read-progress" aria-hidden="true" />;
}
