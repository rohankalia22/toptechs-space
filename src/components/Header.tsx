"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { categoryPath } from "@/lib/utils";
import { LIVE_TOOLS, toolPath } from "@/lib/tools";
import MiniBar from "@/components/MiniBar";

type Cat = { name: string; slug: string };

const navLink =
  "whitespace-nowrap border-b-[1.5px] border-transparent pb-0.5 text-[0.88rem] text-ink-dim transition-colors hover:border-orange hover:text-ink";

/** Desktop "Free Tools" dropdown listing every tool in the Device Lab. */
function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();
  /* Hover already opens the menu, so a plain toggle on click would immediately
     close what the pointer just opened. Remember which one opened it. */
  const openedByHover = useRef(false);
  /* Closing on a short delay survives the diagonal cursor path from the trigger
     to an item on the far side of the panel. */
  const closeTimer = useRef<number | null>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openNow = () => {
    cancelClose();
    openedByHover.current = true;
    setOpen(true);
  };
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      openedByHover.current = false;
      setOpen(false);
    }, 220);
  };

  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className="nav-menu"
      ref={wrapRef}
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onFocusCapture={openNow}
    >
      <button
        type="button"
        className={`${navLink} flex items-center gap-1.5`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          // A click that merely follows a hover should leave the menu open.
          if (openedByHover.current) {
            openedByHover.current = false;
            cancelClose();
            setOpen(true);
            return;
          }
          setOpen((v) => !v);
        }}
      >
        Free Tools
        <svg
          className="nav-caret"
          width="9"
          height="6"
          viewBox="0 0 9 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M1 1l3.5 3.5L8 1" />
        </svg>
      </button>

      {open && (
        <div className="nav-panel" id={panelId}>
          {LIVE_TOOLS.map((t) => (
            <Link
              key={t.slug}
              href={toolPath(t.slug)}
              className="nav-item"
              onClick={() => setOpen(false)}
            >
              <b>{t.name}</b>
              <span>{t.blurb}</span>
            </Link>
          ))}
          <Link
            href="/tools"
            className="nav-item"
            onClick={() => setOpen(false)}
            style={{ borderTop: "1px solid var(--color-line)" }}
          >
            <b className="text-orange">All device tests →</b>
            <span>The full Device Lab</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Header({ categories }: { categories: Cat[] }) {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  return (
    <>
    <header className="relative z-40 border-b border-ink bg-bg">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        {/* masthead */}
        <div className="flex items-center justify-between gap-5 py-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-[1.65rem] font-bold tracking-[-0.032em] sm:text-[2.1rem]"
            onClick={() => setOpen(false)}
          >
            Top<em className="not-italic font-normal italic text-orange">Techs</em>
            <span className="orb" aria-hidden="true">
              <i />
              <b />
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-[0.76rem] uppercase tracking-[0.09em] text-ink-faint md:block">
              Independent tech reviews
            </span>
            <button
              className="p-1.5 text-ink lg:hidden"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
              </svg>
            </button>
          </div>
        </div>

        {/* sections — wraps rather than scrolls, so the dropdown isn't clipped */}
        <nav
          className="hidden flex-wrap items-center gap-x-7 gap-y-1 border-t border-line py-2.5 lg:flex"
          aria-label="Sections"
        >
          {categories.map((c) => (
            <Link key={c.slug} href={categoryPath(c.slug)} className={navLink}>
              {c.name}
            </Link>
          ))}
          <ToolsMenu />
          <Link href="/#newsletter" className={navLink}>
            Newsletter
          </Link>
          <Link href="/write-for-us" className={navLink}>
            Write for Us
          </Link>
        </nav>
      </div>

      {open && (
        <nav
          className="mx-auto flex max-w-[1180px] flex-col border-t border-line px-5 py-2 sm:px-8 lg:hidden"
          aria-label="Sections"
        >
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={categoryPath(c.slug)}
              className="border-b border-line py-3 text-[0.95rem] text-ink-dim hover:text-orange"
              onClick={() => setOpen(false)}
            >
              {c.name}
            </Link>
          ))}

          {/* Device tests: expandable, so the mobile menu stays short by default */}
          <button
            type="button"
            className="flex items-center justify-between border-b border-line py-3 text-left text-[0.95rem] text-ink-dim"
            aria-expanded={toolsOpen}
            onClick={() => setToolsOpen((v) => !v)}
          >
            Free Tools
            <svg
              className="nav-caret"
              width="10"
              height="7"
              viewBox="0 0 9 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
              style={{ transform: toolsOpen ? "rotate(180deg)" : undefined }}
            >
              <path d="M1 1l3.5 3.5L8 1" />
            </svg>
          </button>
          {toolsOpen && (
            <div className="flex flex-col border-b border-line pb-2 pl-3">
              {LIVE_TOOLS.map((t) => (
                <Link
                  key={t.slug}
                  href={toolPath(t.slug)}
                  className="py-2.5 text-[0.9rem] text-ink-faint hover:text-orange"
                  onClick={() => setOpen(false)}
                >
                  {t.name}
                </Link>
              ))}
              <Link
                href="/tools"
                className="py-2.5 text-[0.9rem] text-orange"
                onClick={() => setOpen(false)}
              >
                All device tests →
              </Link>
            </div>
          )}

          <Link
            href="/write-for-us"
            className="border-b border-line py-3 text-[0.95rem] text-ink-dim hover:text-orange"
            onClick={() => setOpen(false)}
          >
            Write for Us
          </Link>
          <Link
            href="/#newsletter"
            className="py-3 text-[0.95rem] text-orange"
            onClick={() => setOpen(false)}
          >
            Newsletter
          </Link>
        </nav>
      )}
    </header>

    {/* The masthead itself stays put; this is the bar that follows you down. */}
    <MiniBar categories={categories} />
    </>
  );
}
