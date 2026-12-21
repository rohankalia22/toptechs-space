"use client";

import { useEffect } from "react";

/**
 * Cursor-following preview plate for the article river — an engraved
 * "astronomical plate" rendered per category. Desktop + fine-pointer only,
 * and skipped entirely for reduced-motion visitors.
 */
const GLYPHS: Record<string, string> = {
  gadgets:
    '<path d="M40 74 v-13 a30 30 0 0 1 60 0 v13"/><rect x="32" y="70" width="16" height="26" rx="7"/><rect x="92" y="70" width="16" height="26" rx="7"/>',
  phones:
    '<rect x="52" y="34" width="36" height="72" rx="5"/><circle cx="70" cy="97" r="3.4"/>',
  laptops:
    '<rect x="38" y="44" width="64" height="42" rx="3"/><path d="M30 94 h80 l-6 6 h-68 z"/>',
  ai: '<circle cx="70" cy="68" r="20"/><path d="M70 34 v14 M70 88 v14 M36 68 h14 M90 68 h14"/>',
  software:
    '<rect x="34" y="40" width="72" height="54" rx="4"/><path d="M34 52 h72 M60 64 l-9 9 l9 9 M80 64 l9 9 l-9 9"/>',
  "how-to":
    '<rect x="40" y="44" width="60" height="40" rx="3"/><path d="M46 96 a16 16 0 0 1 16 -16 M46 96 a30 30 0 0 1 30 -30"/>',
};

export default function HoverPlate() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 901px) and (pointer: fine)").matches) return;

    const peek = document.createElement("div");
    peek.id = "peek";
    peek.setAttribute("aria-hidden", "true");
    document.body.appendChild(peek);

    const rows = Array.from(
      document.querySelectorAll<HTMLElement>("[data-plate]")
    );
    if (rows.length === 0) {
      peek.remove();
      return;
    }

    const svg = (key: string, cap: string) =>
      '<svg viewBox="0 0 140 130" aria-hidden="true">' +
      '<rect width="140" height="130" fill="var(--color-bg)"/>' +
      '<g stroke="var(--color-line)" fill="none" stroke-width="1">' +
      '<circle cx="70" cy="68" r="50"/><ellipse cx="70" cy="68" rx="62" ry="23"/></g>' +
      '<g stroke="var(--color-ink)" fill="none" stroke-width="1.5" stroke-linecap="round">' +
      (GLYPHS[key] || GLYPHS.gadgets) +
      "</g>" +
      '<circle cx="112" cy="30" r="3" fill="var(--color-orange)"/>' +
      "</svg>" +
      '<div class="cap">' +
      cap +
      "</div>";

    const onEnter = (e: Event) => {
      const el = e.currentTarget as HTMLElement;
      peek.innerHTML = svg(
        el.dataset.plate || "gadgets",
        el.dataset.plateLabel || "Plate"
      );
      peek.classList.add("on");
    };
    const onLeave = () => peek.classList.remove("on");

    rows.forEach((r) => {
      r.addEventListener("mouseenter", onEnter);
      r.addEventListener("mouseleave", onLeave);
    });

    let raf: number | null = null;
    const onMove = (e: MouseEvent) => {
      if (raf !== null) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        peek.style.left = e.clientX + 130 + "px";
        peek.style.top = e.clientY + "px";
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      rows.forEach((r) => {
        r.removeEventListener("mouseenter", onEnter);
        r.removeEventListener("mouseleave", onLeave);
      });
      window.removeEventListener("mousemove", onMove);
      if (raf !== null) cancelAnimationFrame(raf);
      peek.remove();
    };
  }, []);

  return null;
}
