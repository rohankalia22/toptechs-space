"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import StarAtlas from "@/components/StarAtlas";
import type { AtlasData } from "@/lib/star-atlas";
import { HERO_ROUND } from "@/lib/hero-picks";

export type HeroPost = {
  id: string;
  title: string;
  href: string;
  excerpt: string;
  category: string | null;
  date: string;
  minutes: number;
  /** The guide's picks charted as a constellation. */
  atlas: AtlasData;
};

/**
 * The lead of the paper: buying guides rotate while the sky beside them
 * charts each one's picks (StarAtlas.tsx). The server sends two rounds of six
 * (hero-picks.ts); the dots show the current six, and after the sixth story
 * six different guides take over.
 *
 * Slides are grid-stacked and the chart box has a fixed aspect ratio, so the
 * block's height is set from the first paint and changing slides never shifts
 * the page.
 *
 * Rotation is driven by the active dot's 7-second fill animation: it pauses
 * for free with animation-play-state while the pointer or focus is on the
 * story or the chart, and its animationend moves to the next story. Readers
 * who ask for reduced motion get no automatic rotation, only the dots.
 */
export default function HeroDeck({ posts }: { posts: HeroPost[] }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, prefersReduced, () => false);

  if (posts.length === 0) return null;
  const active = posts[index];
  const roundStart = index - (index % HERO_ROUND);
  const round = posts.slice(roundStart, roundStart + HERO_ROUND);
  const hold = {
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocusCapture: () => setHeld(true),
    onBlurCapture: () => setHeld(false),
  };

  return (
    <section
      className="hero-deck grid gap-[clamp(28px,4vw,48px)] pb-[clamp(26px,3.5vw,44px)] pt-[clamp(34px,5vw,64px)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-center"
      aria-roledescription="carousel"
      aria-label="Buying guides"
    >
      {/* ---- rotating story ---- */}
      <div>
        <div className="grid" {...hold}>
          {posts.map((p, i) => (
            <article
              key={p.id}
              className={`col-start-1 row-start-1 transition-opacity duration-500 ${
                i === index
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
              aria-hidden={i !== index}
            >
              <div className="mb-4 flex flex-wrap items-center gap-3">
                {p.category && <span className="chip">{p.category}</span>}
                <span className="meta-line">
                  {p.date} · {p.minutes} min read
                </span>
              </div>
              {/* Only the visible slide is the page's h1 — stacked h1s would
                  wreck the heading hierarchy for crawlers. The hidden slides
                  carry the same styling on a neutral element. */}
              {i === index ? (
                <h1
                  className="text-[clamp(2.3rem,5.6vw,3.9rem)] leading-[0.99]"
                  data-vf=""
                >
                  <Link href={p.href} className="sweep">
                    {p.title}
                  </Link>
                </h1>
              ) : (
                <div
                  className="font-display text-[clamp(2.3rem,5.6vw,3.9rem)] font-bold leading-[0.99] tracking-[-0.014em]"
                  aria-hidden="true"
                >
                  <Link href={p.href} className="sweep" tabIndex={-1}>
                    {p.title}
                  </Link>
                </div>
              )}
              <p className="clamp-3 mt-5 max-w-[46ch] text-[clamp(1.02rem,1.5vw,1.24rem)] leading-[1.5] text-ink-dim">
                {p.excerpt}
              </p>
            </article>
          ))}
        </div>

        {posts.length > 1 && (
          <div className="hero-dots" role="group" aria-label="Choose a guide">
            {round.map((p, k) => {
              const i = roundStart + k;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={i === index ? "is-on" : undefined}
                  aria-label={`Guide ${k + 1} of ${round.length}: ${p.title}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                >
                  {i === index && !reduced && (
                    <span
                      key={index}
                      className="hero-fill"
                      style={{ animationPlayState: held ? "paused" : "running" }}
                      onAnimationEnd={() => setIndex((n) => (n + 1) % posts.length)}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ---- the sky: no panel, the chart sits straight on the page ---- */}
      <figure className="hero-sky w-full min-w-0 max-w-[560px] lg:max-w-none" {...hold}>
        <StarAtlas key={active.id} data={active.atlas} href={active.href} />
      </figure>
    </section>
  );
}

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function prefersReduced() {
  return window.matchMedia(REDUCED).matches;
}
