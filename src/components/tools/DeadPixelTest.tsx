"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Solid fills, ordered the way you should actually inspect a panel: black and
   white first (they expose dead and bright pixels), then the three subpixel
   primaries, then the secondaries and a mid grey for backlight mura. */
const COLORS = [
  { name: "Black", css: "#000000", hint: "Bright or coloured dots here are stuck pixels." },
  { name: "White", css: "#ffffff", hint: "Black dots here are dead pixels. Also check for dust and smudges." },
  { name: "Red", css: "#ff0000", hint: "A dot that isn't red has a failed red subpixel." },
  { name: "Green", css: "#00ff00", hint: "Green is the harshest test — most panel flaws show up here." },
  { name: "Blue", css: "#0000ff", hint: "Look for dots that read black or purple." },
  { name: "Cyan", css: "#00ffff", hint: "Checks the green and blue subpixels together." },
  { name: "Magenta", css: "#ff00ff", hint: "Checks the red and blue subpixels together." },
  { name: "Yellow", css: "#ffff00", hint: "Checks the red and green subpixels together." },
  { name: "Grey 50%", css: "#808080", hint: "Reveals uneven backlight, clouding and IPS glow." },
];

type FsElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void>;
};
type FsDocument = Document & {
  webkitExitFullscreen?: () => Promise<void>;
  webkitFullscreenElement?: Element | null;
};

export default function DeadPixelTest() {
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(false);
  const [idle, setIdle] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const layerRef = useRef<HTMLDivElement | null>(null);
  const idleTimer = useRef<number | null>(null);

  const color = COLORS[index];

  const wake = useCallback(() => {
    setIdle(false);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600);
  }, []);

  /* indexRef mirrors index so go() can compute the next colour without nesting
     one state update inside another's updater. */
  const indexRef = useRef(0);

  const select = useCallback((n: number) => {
    indexRef.current = n;
    setIndex(n);
    setSeen((s) => (s.has(n) ? s : new Set(s).add(n)));
  }, []);

  const go = useCallback(
    (delta: number) => {
      select((indexRef.current + delta + COLORS.length) % COLORS.length);
      wake();
    },
    [select, wake]
  );

  const start = useCallback(() => {
    setActive(true);
    select(indexRef.current);
    wake();
    // Real fullscreen is nicer (no browser chrome), but the layer is
    // position:fixed so the test still works if this is refused.
    const el = layerRef.current as FsElement | null;
    requestAnimationFrame(() => {
      const req = el?.requestFullscreen ?? el?.webkitRequestFullscreen;
      if (el && req) req.call(el).catch(() => {});
    });
  }, [select, wake]);

  const stop = useCallback(() => {
    setActive(false);
    const doc = document as FsDocument;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      const exit = doc.exitFullscreen ?? doc.webkitExitFullscreen;
      if (exit) exit.call(doc).catch(() => {});
    }
  }, []);

  /* While the layer is up: drive it from the keyboard, keep the page from
     scrolling underneath, and follow the browser's own fullscreen exit. */
  useEffect(() => {
    if (!active) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stop();
        return;
      }
      if (["ArrowRight", "ArrowDown", " ", "Enter", "PageDown"].includes(e.key)) {
        e.preventDefault();
        go(1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(-1);
      }
    };
    const onFsChange = () => {
      const doc = document as FsDocument;
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement) setActive(false);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      document.body.style.overflow = prevOverflow;
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [active, go, stop]);

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Current colour</dt>
          <dd style={{ fontSize: "1.15rem" }}>{color.name}</dd>
        </div>
        <div className="stat-cell">
          <dt>Screens viewed</dt>
          <dd>
            {seen.size}
            <small> / {COLORS.length}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Mode</dt>
          <dd style={{ fontSize: "1.05rem" }}>{active ? "Full screen" : "Preview"}</dd>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="tool-cta" onClick={start}>
          Start full-screen test
        </button>
        <div className="swatches" role="group" aria-label="Choose a colour">
          {COLORS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              className="swatch"
              style={{ background: c.css }}
              aria-label={c.name}
              aria-pressed={i === index}
              onClick={() => select(i)}
            />
          ))}
        </div>
      </div>

      <p className="mt-3 text-[0.88rem] text-ink-dim">
        <strong className="text-ink">{color.name}:</strong> {color.hint}
      </p>

      <p className="mt-4 text-[0.82rem] text-ink-faint">
        In full screen: tap or click to advance, arrow keys to move between colours,
        Esc to finish. Turn your brightness up first, and clean the screen so dust
        isn&apos;t mistaken for a dead pixel.
      </p>

      {active && (
        <div
          ref={layerRef}
          className="fs-layer"
          data-idle={idle ? "1" : "0"}
          style={{ background: color.css }}
          onClick={() => go(1)}
          onPointerMove={wake}
          role="button"
          tabIndex={-1}
          aria-label={`${color.name} test screen. Click to advance, Escape to exit.`}
        >
          <div className="fs-hud" onClick={(e) => e.stopPropagation()}>
            <strong>
              {index + 1} / {COLORS.length} — {color.name}
            </strong>
            <br />
            {color.hint}
            <br />
            <span className="mt-2 inline-flex gap-2">
              <button type="button" className="ctl" onClick={() => go(-1)}>
                ← Back
              </button>
              <button type="button" className="ctl" onClick={() => go(1)}>
                Next →
              </button>
              <button type="button" className="ctl" onClick={stop}>
                Finish
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
