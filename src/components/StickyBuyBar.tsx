"use client";

import { useEffect, useState } from "react";
import type { ProductPick } from "@/lib/award";
import { ctaLabel } from "@/lib/store";

/**
 * Phone-only bar carrying the top pick. It stays hidden until the reader is
 * past the intro — showing it immediately would cover the opening paragraph
 * and read as an ad rather than a shortcut.
 *
 * Height is fixed and it is `position: fixed`, so it is outside normal flow
 * and contributes nothing to layout shift.
 */
export default function StickyBuyBar({ pick }: { pick: ProductPick }) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!pick.url || dismissed) return null;

  return (
    <div className="buybar lg:hidden" data-open={show ? "1" : "0"} aria-hidden={!show}>
      <div className="buybar-in">
        <div className="buybar-txt">
          <p className="buybar-k">Top pick</p>
          <p className="buybar-n">
            {pick.name}
            {pick.price ? ` · ${pick.price}` : ""}
          </p>
        </div>
        <a
          className="buybar-cta"
          href={pick.url}
          target="_blank"
          rel="nofollow noopener sponsored"
          tabIndex={show ? 0 : -1}
        >
          {ctaLabel(pick.url)}
        </a>
        <button
          type="button"
          className="buybar-x"
          onClick={() => setDismissed(true)}
          aria-label="Hide buy bar"
          tabIndex={show ? 0 : -1}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
