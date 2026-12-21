"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type DeckPost = {
  id: string;
  title: string;
  href: string;
  excerpt: string;
  category: string | null;
  minutes: number;
  cover: string | null;
  /** Inline animated cover markup, rendered on the server. */
  coverSvg?: string | null;
};

const ROTATE_MS = 30_000;

/**
 * Three secondary stories that swap for the next three every 30 seconds, so
 * the homepage surfaces nine guides in the space of one row.
 *
 * Every group is rendered into the same grid cell and cross-faded. The block
 * is therefore as tall as its tallest group from the very first paint and a
 * swap can never nudge the page — the same trick the lead carousel uses.
 *
 * Covers for the off-screen groups are held back until four seconds after
 * mount. They are still lazy, but an opacity-0 element is "rendered" as far as
 * the loader is concerned, so without this all nine would queue up alongside
 * the LCP image and compete with it for bandwidth.
 */
export default function DeckRotator({ posts }: { posts: DeckPost[] }) {
  const groups: DeckPost[][] = [];
  for (let i = 0; i < posts.length; i += 3) groups.push(posts.slice(i, i + 3));

  const [index, setIndex] = useState(0);
  const [warm, setWarm] = useState(false);
  const paused = useRef(false);

  useEffect(() => {
    const t = window.setTimeout(() => setWarm(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (groups.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden || paused.current) return;
      setIndex((i) => (i + 1) % groups.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [groups.length]);

  if (groups.length === 0) return null;

  return (
    <section
      className="reveal pt-2"
      aria-label="Also new"
      aria-roledescription="carousel"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocusCapture={() => (paused.current = true)}
      onBlurCapture={() => (paused.current = false)}
    >
      <div className="flex items-center justify-between gap-4 pb-3">
        <span className="meta-line">Also new</span>
        {groups.length > 1 && (
          <div className="deck-dots">
            {groups.map((_, i) => (
              <button
                key={i}
                type="button"
                className={i === index ? "is-on" : undefined}
                aria-label={`Show stories ${i * 3 + 1}–${i * 3 + groups[i].length}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="grid border-t border-ink">
        {groups.map((group, g) => (
          <div
            key={g}
            className={`col-start-1 row-start-1 grid transition-opacity duration-500 md:grid-cols-3 ${
              g === index
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            aria-hidden={g !== index}
          >
            {group.map((p, i) => (
              <article
                key={p.id}
                className={`group border-b border-line py-7 md:border-b-0 md:px-6 ${
                  i === 0 ? "md:pl-0" : ""
                } ${
                  i === group.length - 1
                    ? "md:border-r-0 md:pr-0"
                    : "md:border-r md:border-line"
                }`}
              >
                {(p.coverSvg || p.cover) && (
                  <Link
                    href={p.href}
                    className="thumb thumb-16x9 mb-3 block"
                    tabIndex={g === index ? 0 : -1}
                  >
                    {(g === index || warm) && (p.coverSvg ? (
                      <span className="tt-art" dangerouslySetInnerHTML={{ __html: p.coverSvg }} />
                    ) : p.cover && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={p.cover}
                        alt=""
                        width={1200}
                        height={630}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </Link>
                )}
                {p.category && <span className="chip">{p.category}</span>}
                <h2 className="clamp-2 my-2 text-[1.3rem] leading-[1.14]">
                  <Link href={p.href} className="sweep" tabIndex={g === index ? 0 : -1}>
                    {p.title}
                  </Link>
                </h2>
                <p className="clamp-3 mb-3 text-[0.95rem] text-ink-dim">{p.excerpt}</p>
                <span className="meta-line">{p.minutes} min read</span>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
