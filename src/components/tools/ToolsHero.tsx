"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LIVE_TOOLS, DEVICE_LABEL, GROUP_LABEL, toolPath } from "@/lib/tools";

const ROTATE_MS = 2800;

const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True when the visitor has asked for less movement. */
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

/**
 * Hub lead: a fixed headline beside a card that cycles through every tool.
 *
 * Slides are grid-stacked so the card's height is the tallest slide from the
 * first paint — changing slides never shifts the page (CLS stays at zero).
 * Rotation is fully automatic, matching the homepage deck: no arrows, just
 * dots and a counter. It pauses on hover, on focus, when the tab is hidden,
 * and entirely for anyone who prefers reduced motion.
 */
export default function ToolsHero() {
  const [index, setIndex] = useState(0);
  const paused = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || LIVE_TOOLS.length < 2) return;
    const id = window.setInterval(() => {
      if (document.hidden || paused.current) return;
      setIndex((i) => (i + 1) % LIVE_TOOLS.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [reduced]);

  const active = LIVE_TOOLS[index];

  return (
    <section
      className="hub-hero"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocusCapture={() => (paused.current = true)}
      onBlurCapture={() => (paused.current = false)}
      aria-roledescription="carousel"
      aria-label="Free device tests"
    >
      <svg className="rings" viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="80" />
        <circle cx="200" cy="200" r="130" />
        <circle cx="200" cy="200" r="180" />
      </svg>

      <div className="grid items-center gap-[clamp(26px,4vw,52px)] lg:grid-cols-[1.15fr_1fr]">
        {/* ---- fixed side: the page's real heading ---- */}
        <div>
          <span className="chip">Device Lab</span>
          <h1 className="mt-3 max-w-[20ch] text-[clamp(2.2rem,5.6vw,4rem)] leading-[0.97]">
            Test your hardware in the browser
          </h1>
          {/* One template literal rather than text mixed with {expressions}:
              JSX strips the whitespace either side of an expression that sits on
              its own line, which silently glued words together here. */}
          <p className="mt-5 max-w-[52ch] text-[1.06rem] leading-relaxed text-ink-dim">
            {`${LIVE_TOOLS.length} free tests for the device you own — or the second-hand laptop, phone or controller you're about to pay for. Nothing to install, no sign-up, and no keystroke, photo or recording ever leaves your device.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={toolPath(LIVE_TOOLS[0].slug)} className="tool-cta">
              Start the full check →
            </Link>
            <span className="text-[0.85rem] text-ink-faint">
              Each test hands you to the next.
            </span>
          </div>
        </div>

        {/* ---- rotating side ---- */}
        <div>
          <div className="grid">
            {LIVE_TOOLS.map((t, i) => {
              const on = i === index;
              return (
                <Link
                  key={t.slug}
                  href={toolPath(t.slug)}
                  aria-hidden={!on}
                  tabIndex={on ? 0 : -1}
                  className={`hero-slide col-start-1 row-start-1 ${
                    on ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <svg
                      width="30"
                      height="30"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-orange"
                      aria-hidden="true"
                    >
                      {t.paths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </svg>
                    <span className="text-[0.66rem] uppercase tracking-[0.13em] text-ink-faint">
                      {DEVICE_LABEL[t.device]}
                    </span>
                  </span>

                  <span className="mt-5 block font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-[1.05]">
                    {t.name}
                  </span>
                  <span className="mt-2 block text-[0.95rem] leading-snug text-ink-dim">
                    {t.blurb}
                  </span>
                  <span className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="text-[0.72rem] uppercase tracking-[0.12em] text-ink-faint">
                      {GROUP_LABEL[t.group]}
                    </span>
                    <span className="text-[0.9rem] text-orange">Open test →</span>
                  </span>
                </Link>
              );
            })}
          </div>

          {/* ---- dots + counter, no arrows ---- */}
          <div className="mt-4 flex items-center gap-3">
            <span className="flex flex-1 flex-wrap gap-1.5" role="tablist" aria-label="Choose a test">
              {LIVE_TOOLS.map((t, i) => (
                <button
                  key={t.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={t.name}
                  className="hero-dot"
                  data-on={i === index ? "1" : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </span>
            <span className="meta-line whitespace-nowrap">
              {String(index + 1).padStart(2, "0")} / {String(LIVE_TOOLS.length).padStart(2, "0")}
            </span>
          </div>

          {/* Thin timer line; keyed on index so it restarts with each slide. */}
          {!reduced && (
            <span className="hero-timer mt-2" aria-hidden="true">
              <i key={index} style={{ animationDuration: `${ROTATE_MS}ms` }} />
            </span>
          )}

          <p className="sr-only" aria-live="polite">
            Showing {active.name}: {active.blurb}
          </p>
        </div>
      </div>
    </section>
  );
}
