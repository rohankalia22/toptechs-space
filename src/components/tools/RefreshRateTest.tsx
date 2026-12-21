"use client";

import { useCallback, useEffect, useState } from "react";

const DURATION_MS = 3000;
/** Enough samples for the median to mean something. */
const MIN_SAMPLES = 30;
/** Never spin forever: some environments barely deliver frames at all. */
const HARD_TIMEOUT_MS = 6000;
/** A gap longer than this isn't a refresh interval, it's a stall. */
const STALL_MS = 100;
/** Rates real panels ship at, used to snap a noisy measurement to a verdict. */
const NOMINAL = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 200, 240, 300, 360];

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

type Result = {
  hz: number;
  nominal: number | null;
  minMs: number;
  maxMs: number;
  frames: number;
  dropped: number;
  interrupted: boolean;
  /** The browser never delivered enough frames to measure anything. */
  starved: boolean;
};

export default function RefreshRateTest() {
  const [runId, setRunId] = useState(0);
  const [live, setLive] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const rerun = useCallback(() => {
    setResult(null);
    setLive(0);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    let raf = 0;
    let prev = 0;
    let skipped = 0;
    let lastPublish = 0;
    let interrupted = false;
    const deltas: number[] = [];
    const started = performance.now();

    const onVisibility = () => {
      // A backgrounded tab is throttled to ~1fps, which would poison the run.
      if (document.hidden) interrupted = true;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const finish = () => {
      // Gaps under STALL_MS are plausible refresh intervals; anything longer is
      // the environment stalling. Prefer the clean ones when we have enough.
      const clean = deltas.filter((d) => d < STALL_MS);
      const starved = clean.length < MIN_SAMPLES;
      const usable = clean.length >= 8 ? clean : deltas;

      if (usable.length === 0) {
        setResult({
          hz: 0,
          nominal: null,
          minMs: 0,
          maxMs: 0,
          frames: 0,
          dropped: 0,
          interrupted,
          starved: true,
        });
        return;
      }

      const med = median(usable);
      const hz = 1000 / med;
      const near = starved ? null : NOMINAL.find((n) => Math.abs(n - hz) / n < 0.04) ?? null;
      setResult({
        hz: Math.round(hz * 10) / 10,
        nominal: near,
        minMs: Math.round(Math.min(...usable) * 100) / 100,
        maxMs: Math.round(Math.max(...usable) * 100) / 100,
        frames: usable.length,
        dropped: usable.filter((d) => d > med * 1.5).length,
        interrupted,
        starved,
      });
    };

    const tick = (t: number) => {
      if (prev) {
        const d = t - prev;
        // The first frames after start are irregular, so ignore them.
        if (skipped < 5) skipped++;
        else if (d > 0 && d < 2000) deltas.push(d);
      }
      prev = t;

      if (deltas.length > 12 && t - lastPublish > 250) {
        lastPublish = t;
        const recent = deltas.slice(-45).filter((d) => d < STALL_MS);
        if (recent.length > 5) setLive(Math.round(1000 / median(recent)));
      }

      const elapsed = performance.now() - started;
      // Stop at the normal duration once there's enough data — but always stop
      // at the hard timeout, so a frame-starved browser reports instead of hanging.
      if ((elapsed >= DURATION_MS && deltas.length >= MIN_SAMPLES) || elapsed >= HARD_TIMEOUT_MS) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [runId]);

  const measuring = result === null;

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Refresh rate</dt>
          <dd style={{ fontSize: "1.8rem" }}>
            {result ? result.hz : live || "…"}
            <small> Hz</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Panel reads as</dt>
          <dd style={{ fontSize: "1.2rem" }}>
            {result ? (result.nominal ? `${result.nominal} Hz` : "Non-standard") : "—"}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Frame time</dt>
          <dd>
            {result ? result.minMs : "—"}
            <small>–{result ? `${result.maxMs} ms` : ""}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Late frames</dt>
          <dd>
            {result ? result.dropped : "—"}
            <small> of {result ? result.frames : "…"}</small>
          </dd>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {result ? `Measured ${result.hz} hertz.` : "Measuring refresh rate."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="tool-cta" onClick={rerun} disabled={measuring}>
          {measuring ? "Measuring…" : "Measure again"}
        </button>
        <span className="text-[0.82rem] text-ink-faint">
          {measuring
            ? "Keep this tab in the foreground for three seconds."
            : "Run it a second time to confirm — the first run can read low."}
        </span>
      </div>

      {result?.starved && !result.interrupted && (
        <p className="tool-note mt-4">
          <strong className="text-ink">Your browser isn&apos;t delivering frames</strong> —
          only {result.frames} usable {result.frames === 1 ? "sample" : "samples"} arrived in
          six seconds, so {result.hz > 0 ? `the ${result.hz} Hz above` : "no figure"}{" "}
          is not your panel&apos;s refresh rate. This happens on remote desktop and virtual machines,
          inside heavy battery-saver modes, when the tab is on a screen that isn&apos;t
          drawing, or when the browser has animation disabled. Run it again on the machine
          itself, plugged in, in a foreground window.
        </p>
      )}

      {result?.interrupted && (
        <p className="tool-note mt-4">
          You switched away from this tab while it was measuring, so this reading is too
          low to trust. Browsers throttle background tabs to about one frame a second.
          Run it again and stay on the page.
        </p>
      )}

      {result && !result.interrupted && !result.starved && (
        <div className="tool-panel mt-4 p-4">
          <p className="eyebrow">What this means</p>
          <p className="mt-2 text-[0.94rem] leading-relaxed text-ink-dim">
            {result.nominal
              ? `Your display is running at about ${result.nominal} Hz, drawing a new frame every ${(1000 / result.nominal).toFixed(1)} ms. `
              : `Your display measured ${result.hz} Hz, which doesn't match a standard mode — variable refresh rate (FreeSync or G-Sync) will do this, and so will a browser that's throttling animation. `}
            {result.dropped > result.frames * 0.05
              ? `${result.dropped} of ${result.frames} frames arrived late, so something on this machine is competing for the GPU — close other tabs and heavy apps, then measure again.`
              : "Frame pacing was even, with no meaningful stutter during the run."}
          </p>
        </div>
      )}
    </div>
  );
}
