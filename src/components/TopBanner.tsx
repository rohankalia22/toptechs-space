"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type BannerItem = { href: string; title: string; label: string };

/**
 * A single hairline strip above the masthead that cycles through the newest
 * guides. The row has a fixed height and the items are stacked in one grid
 * cell, so swapping never nudges the page down. Pauses on hover/focus and on
 * hidden tabs; reduced-motion visitors just get the newest item, static.
 */
export default function TopBanner({ items }: { items: BannerItem[] }) {
  const [index, setIndex] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden || paused.current) return;
      setIndex((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(id);
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div
      className="border-b border-line bg-surface"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocusCapture={() => (paused.current = true)}
      onBlurCapture={() => (paused.current = false)}
      aria-live="off"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="grid h-11 items-center">
          {items.map((item, i) => (
            <div
              key={item.href}
              className={`col-start-1 row-start-1 flex min-w-0 items-center gap-3 transition-opacity duration-500 ${
                i === index
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
              aria-hidden={i !== index}
            >
              {/* On narrow screens only the star survives — the label would
                  eat the headline's room, and the headline is the point. */}
              <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-orange">
                <span aria-hidden="true">✦</span>
                <span className="hidden sm:inline"> {item.label}</span>
              </span>
              <Link
                href={item.href}
                tabIndex={i === index ? 0 : -1}
                className="group flex min-w-0 items-center gap-2 py-2 text-[0.84rem] text-ink-dim transition-colors hover:text-ink"
              >
                <span className="truncate">{item.title}</span>
                <span
                  className="shrink-0 text-orange transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
