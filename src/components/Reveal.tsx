"use client";

import { useEffect } from "react";

/**
 * Adds the .in class to every .reveal element as it scrolls into view, once.
 * Mounted once per page; elements opt in by carrying the class server-side, so
 * there is no layout shift and no-JS visitors still see content (CSS keeps the
 * hidden state only while JS can un-hide it — see the fallback timer below).
 */
export default function Reveal() {
  useEffect(() => {
    // Tell the layout's failsafe that the observer is alive.
    (window as unknown as { __revealReady?: boolean }).__revealReady = true;

    const els = document.querySelectorAll<HTMLElement>(".reveal:not(.in)");
    if (els.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );
    els.forEach((el) => io.observe(el));

    // Safety net: never leave content invisible if something goes wrong.
    const t = setTimeout(() => {
      document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add("in");
      });
    }, 1200);

    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  return null;
}
