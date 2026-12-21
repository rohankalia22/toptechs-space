"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const COLS = 12;
const ROWS = 16;
const TOTAL = COLS * ROWS;

type Dot = { id: number; x: number; y: number };

/* Read once on the client, without an effect: React uses the server snapshot
   during hydration and the real value immediately after. */
const neverChanges = () => () => {};
const usePointerEvents = () =>
  useSyncExternalStore(
    neverChanges,
    () => "PointerEvent" in window,
    () => true
  );

export default function TouchScreenTest() {
  const [view, setView] = useState<{ dots: Dot[]; covered: number }>({ dots: [], covered: 0 });
  const [maxTouch, setMaxTouch] = useState(0);
  const supported = usePointerEvents();

  const padRef = useRef<HTMLDivElement | null>(null);
  const hitRef = useRef<Set<number>>(new Set());
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  /* One React update per animation frame, no matter how many fingers are
     moving — the cells themselves are painted by direct DOM writes below. */
  const flush = useCallback(() => {
    rafRef.current = null;
    const dots = [...pointersRef.current.entries()].map(([id, p]) => ({ id, x: p.x, y: p.y }));
    setView({ dots, covered: hitRef.current.size });
  }, []);

  /** Coalesce pointermove, which arrives at display rate. */
  const schedule = useCallback(() => {
    if (rafRef.current == null) rafRef.current = requestAnimationFrame(flush);
  }, [flush]);

  /**
   * Press and release are rare, so update immediately instead of waiting for a
   * frame. Without this, an environment that starves requestAnimationFrame
   * (remote desktop, battery saver) leaves finger markers on screen after the
   * fingers have gone.
   */
  const flushNow = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    flush();
  }, [flush]);

  const mark = useCallback((clientX: number, clientY: number) => {
    const pad = padRef.current;
    const rect = rectRef.current;
    if (!pad || !rect || rect.width === 0) return { x: 0, y: 0 };

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cx = Math.floor((x / rect.width) * COLS);
    const cy = Math.floor((y / rect.height) * ROWS);

    if (cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS) {
      const idx = cy * COLS + cx;
      if (!hitRef.current.has(idx)) {
        hitRef.current.add(idx);
        const cell = pad.children[idx] as HTMLElement | undefined;
        if (cell) cell.dataset.hit = "1";
      }
    }
    return { x, y };
  }, []);

  const onDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // A fresh rect per press: cheap, and correct after any scroll or rotate.
      rectRef.current = padRef.current?.getBoundingClientRect() ?? null;
      try {
        (e.target as Element).setPointerCapture?.(e.pointerId);
      } catch {
        /* capture is a nicety; dragging still works without it */
      }
      const p = mark(e.clientX, e.clientY);
      pointersRef.current.set(e.pointerId, p);
      setMaxTouch((m) => Math.max(m, pointersRef.current.size));
      flushNow();
    },
    [mark, flushNow]
  );

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return; // only while pressed
      const p = mark(e.clientX, e.clientY);
      pointersRef.current.set(e.pointerId, p);
      schedule();
    },
    [mark, schedule]
  );

  const onUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(e.pointerId);
      flushNow();
    },
    [flushNow]
  );

  const reset = useCallback(() => {
    hitRef.current.clear();
    pointersRef.current.clear();
    const pad = padRef.current;
    if (pad) {
      for (let i = 0; i < TOTAL; i++) {
        const cell = pad.children[i] as HTMLElement | undefined;
        if (cell) delete cell.dataset.hit;
      }
    }
    setMaxTouch(0);
    setView({ dots: [], covered: 0 });
  }, []);

  const pct = Math.round((view.covered / TOTAL) * 100);

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Area covered</dt>
          <dd>
            {pct}
            <small>% of {TOTAL} zones</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Touching now</dt>
          <dd>
            {view.dots.length}
            <small> max {maxTouch}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Zones left</dt>
          <dd>{TOTAL - view.covered}</dd>
        </div>
      </div>

      <div className="meter mt-2" role="presentation">
        <i style={{ width: `${pct}%` }} />
      </div>

      <p className="sr-only" aria-live="polite">
        {pct} percent of the test area has responded to touch.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="ctl" onClick={reset}>
          Reset test
        </button>
        <span className="text-[0.82rem] text-ink-faint">
          Drag slowly over every part of the box. Empty squares are dead zones.
        </span>
      </div>

      <div
        ref={padRef}
        className="touch-pad mt-4"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
        role="application"
        aria-label="Touch test area — drag across it to check for dead zones"
      >
        {Array.from({ length: TOTAL }, (_, i) => (
          <div key={i} className="touch-cell" />
        ))}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {view.dots.map((d, i) => (
            <span key={d.id} className="touch-dot" style={{ left: d.x, top: d.y }}>
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      {!supported && (
        <p className="tool-note mt-4">
          This browser doesn&apos;t support pointer events, so the test can&apos;t track
          your finger. Try Chrome, Edge, Safari or Firefox.
        </p>
      )}

      {view.covered > 0 && view.covered < TOTAL && (
        <p className="mt-4 text-[0.86rem] text-ink-dim">
          {TOTAL - view.covered} zones haven&apos;t responded yet. Keep dragging — only
          treat a square as a dead zone once you&apos;ve pressed it directly and it still
          refuses to fill in.
        </p>
      )}
      {view.covered === TOTAL && (
        <p className="mt-4 text-[0.9rem] text-ink">
          Every zone responded. Your touch digitiser has no dead areas.
        </p>
      )}
    </div>
  );
}
