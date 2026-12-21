"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryPath } from "@/lib/utils";
import { LIVE_TOOLS, toolPath } from "@/lib/tools";

type Cat = { name: string; slug: string };

/**
 * The condensed nav that slides in once the full masthead has scrolled away.
 *
 * It is a separate fixed element rather than a shrinking sticky header on
 * purpose. Shrinking the real header would change its height *in flow*, which
 * pulls every element below it upward while the reader is mid-page — a ~70px
 * jump that lands straight in CLS. A fixed overlay is out of flow, so the whole
 * effect costs exactly zero layout shift.
 */
export default function MiniBar({ categories }: { categories: Cat[] }) {
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState(false);
  const sentinel = useRef<HTMLDivElement | null>(null);

  /* An observer on a sentinel left behind the masthead beats a scroll handler:
     the browser reports the crossing itself, so nothing runs per frame. */
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setOn(!e.isIntersecting && e.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Collapse the menus as soon as the bar itself goes away.
  useEffect(() => {
    if (!on) {
      setOpen(false);
      setTools(false);
    }
  }, [on]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    setTools(false);
  };

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="minibar-sentinel" />

      <div className={`minibar${on ? " is-on" : ""}`} aria-hidden={!on}>
        <div className="minibar-pill">
          <Link href="/" className="minibar-mark" tabIndex={on ? 0 : -1} onClick={close}>
            Top<em>Techs</em>
          </Link>

          <span className="minibar-sep" aria-hidden="true" />

          <nav className="minibar-nav" aria-label="Sections">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={categoryPath(c.slug)}
                className="minibar-link"
                tabIndex={on ? 0 : -1}
              >
                {c.name}
              </Link>
            ))}
            <Link href="/tools" className="minibar-link" tabIndex={on ? 0 : -1}>
              Free Tools
            </Link>
            <Link href="/write-for-us" className="minibar-link" tabIndex={on ? 0 : -1}>
              Write for Us
            </Link>
          </nav>

          <Link
            href="/#newsletter"
            className="minibar-cta"
            tabIndex={on ? 0 : -1}
            onClick={close}
          >
            Newsletter
          </Link>

          <button
            type="button"
            className="minibar-burger"
            aria-expanded={open}
            aria-label="Toggle menu"
            tabIndex={on ? 0 : -1}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>

        {open && (
          <nav className="minibar-sheet" aria-label="Sections">
            {categories.map((c) => (
              <Link key={c.slug} href={categoryPath(c.slug)} onClick={close}>
                {c.name}
              </Link>
            ))}
            <button type="button" aria-expanded={tools} onClick={() => setTools((v) => !v)}>
              Free Tools
              <svg
                width="10" height="7" viewBox="0 0 9 6" fill="none"
                stroke="currentColor" strokeWidth="1.5" aria-hidden="true"
                style={{ transform: tools ? "rotate(180deg)" : undefined }}
              >
                <path d="M1 1l3.5 3.5L8 1" />
              </svg>
            </button>
            {tools && (
              <div className="minibar-sub">
                {LIVE_TOOLS.map((t) => (
                  <Link key={t.slug} href={toolPath(t.slug)} onClick={close}>
                    {t.name}
                  </Link>
                ))}
                <Link href="/tools" onClick={close} className="text-orange">
                  All device tests →
                </Link>
              </div>
            )}
            <Link href="/write-for-us" onClick={close}>
              Write for Us
            </Link>
            <Link href="/#newsletter" onClick={close} className="text-orange">
              Newsletter
            </Link>
          </nav>
        )}
      </div>
    </>
  );
}
