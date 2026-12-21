"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Channel = "left" | "right" | "both" | null;

const PRESETS = [60, 100, 440, 1000, 4000, 10000, 15000];
const MIN_HZ = 20;
const MAX_HZ = 20000;
const SWEEP_SECONDS = 20;

/** Slider position (0–100) ↔ frequency, on a log scale so the low end is usable. */
const posToHz = (p: number) => Math.round(MIN_HZ * Math.pow(MAX_HZ / MIN_HZ, p / 100));
const hzToPos = (hz: number) =>
  (Math.log(hz / MIN_HZ) / Math.log(MAX_HZ / MIN_HZ)) * 100;

export default function SpeakerTest() {
  const [channel, setChannel] = useState<Channel>(null);
  const [hz, setHz] = useState(440);
  const [volume, setVolume] = useState(0.15);
  const [sweeping, setSweeping] = useState(false);
  const [alternating, setAlternating] = useState(false);
  const [sweepHz, setSweepHz] = useState(0);
  const [unsupported, setUnsupported] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const leftRef = useRef<GainNode | null>(null);
  const rightRef = useRef<GainNode | null>(null);
  const sweepTimer = useRef<number | null>(null);
  const altTimer = useRef<number | null>(null);
  /* Timers and audio callbacks need the current volume without being torn down
     and rebuilt every time the slider moves. */
  const volRef = useRef(volume);
  useEffect(() => {
    volRef.current = volume;
  }, [volume]);

  /* osc → gainL → merger[0]
     osc → gainR → merger[1] → destination
     A channel merger (rather than a panner) gives a true hard-left / hard-right
     signal, which is what a dead-driver test actually needs. */
  const ensure = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      setUnsupported(true);
      return null;
    }
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gL = ctx.createGain();
    const gR = ctx.createGain();
    const merger = ctx.createChannelMerger(2);

    osc.type = "sine";
    osc.frequency.value = hz;
    gL.gain.value = 0;
    gR.gain.value = 0;

    osc.connect(gL).connect(merger, 0, 0);
    osc.connect(gR).connect(merger, 0, 1);
    merger.connect(ctx.destination);
    osc.start();

    ctxRef.current = ctx;
    oscRef.current = osc;
    leftRef.current = gL;
    rightRef.current = gR;
    return ctx;
  }, [hz]);

  /**
   * A freshly created AudioContext starts suspended and its clock doesn't
   * advance until it resumes. Scheduling a ramp against that stopped clock is
   * why "the first click makes no sound" — so always wait for running state.
   */
  const whenRunning = useCallback((ctx: AudioContext, fn: () => void) => {
    if (ctx.state === "running") fn();
    else ctx.resume().then(fn, fn);
  }, []);

  /** Ramp rather than jump, so there's no click in the speakers. */
  const applyGains = useCallback((ch: Channel, vol: number) => {
    const ctx = ctxRef.current;
    const gL = leftRef.current;
    const gR = rightRef.current;
    if (!ctx || !gL || !gR) return;
    const t = ctx.currentTime;
    const l = ch === "left" || ch === "both" ? vol : 0;
    const r = ch === "right" || ch === "both" ? vol : 0;
    gL.gain.setTargetAtTime(l, t, 0.015);
    gR.gain.setTargetAtTime(r, t, 0.015);
  }, []);

  const stopAll = useCallback(() => {
    if (sweepTimer.current) window.clearInterval(sweepTimer.current);
    if (altTimer.current) window.clearInterval(altTimer.current);
    sweepTimer.current = null;
    altTimer.current = null;
    setSweeping(false);
    setAlternating(false);
    setChannel(null);
    setSweepHz(0);
    applyGains(null, 0);
    const osc = oscRef.current;
    const ctx = ctxRef.current;
    if (osc && ctx) {
      osc.frequency.cancelScheduledValues(ctx.currentTime);
      osc.frequency.setValueAtTime(hz, ctx.currentTime);
    }
    // Let the ramp finish before suspending, or you hear the cut.
    window.setTimeout(() => ctxRef.current?.suspend().catch(() => {}), 120);
  }, [applyGains, hz]);

  const play = useCallback(
    (ch: Exclude<Channel, null>) => {
      const ctx = ensure();
      if (!ctx) return;
      if (altTimer.current) {
        window.clearInterval(altTimer.current);
        altTimer.current = null;
        setAlternating(false);
      }
      setChannel(ch);
      whenRunning(ctx, () => applyGains(ch, volRef.current));
    },
    [applyGains, ensure, whenRunning]
  );

  const startAlternating = useCallback(() => {
    const ctx = ensure();
    if (!ctx) return;
    setAlternating(true);
    let left = true;
    setChannel("left");
    whenRunning(ctx, () => {
      applyGains("left", volRef.current);
      altTimer.current = window.setInterval(() => {
        left = !left;
        const ch: Channel = left ? "left" : "right";
        setChannel(ch);
        applyGains(ch, volRef.current);
      }, 1300);
    });
  }, [applyGains, ensure, whenRunning]);

  const startSweep = useCallback(() => {
    const ctx = ensure();
    if (!ctx) return;
    const osc = oscRef.current;
    if (!osc) return;

    setSweeping(true);
    setChannel("both");

    whenRunning(ctx, () => {
      applyGains("both", volRef.current);

      const now = ctx.currentTime;
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(MIN_HZ, now);
      osc.frequency.exponentialRampToValueAtTime(MAX_HZ, now + SWEEP_SECONDS);

      if (sweepTimer.current) window.clearInterval(sweepTimer.current);
      const started = performance.now();
      sweepTimer.current = window.setInterval(() => {
        setSweepHz(Math.round(oscRef.current?.frequency.value ?? 0));
        if (performance.now() - started > SWEEP_SECONDS * 1000) stopAll();
      }, 120);
    });
  }, [applyGains, ensure, stopAll, whenRunning]);

  // Live-follow the sliders while something is playing.
  useEffect(() => {
    if (!sweeping && oscRef.current && ctxRef.current) {
      oscRef.current.frequency.setTargetAtTime(hz, ctxRef.current.currentTime, 0.02);
    }
  }, [hz, sweeping]);

  useEffect(() => {
    if (channel) applyGains(channel, volume);
  }, [volume, channel, applyGains]);

  useEffect(() => {
    return () => {
      if (sweepTimer.current) window.clearInterval(sweepTimer.current);
      if (altTimer.current) window.clearInterval(altTimer.current);
      try {
        oscRef.current?.stop();
      } catch {
        /* already stopped */
      }
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const playing = channel !== null;

  return (
    <div>
      <p className="tool-note">
        <strong className="text-ink">Turn your volume down before you start</strong> —
        especially on headphones. Begin at about 15% and raise it only if you hear
        nothing. Very high frequencies at high volume are unpleasant and can damage
        hearing.
      </p>

      <div className="stat-grid mt-4">
        <div className="stat-cell">
          <dt>Playing</dt>
          <dd style={{ fontSize: "1.15rem" }}>
            {channel === "left" && "Left only"}
            {channel === "right" && "Right only"}
            {channel === "both" && "Both"}
            {!channel && "Silent"}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Frequency</dt>
          <dd>
            {sweeping && sweepHz ? sweepHz.toLocaleString() : hz.toLocaleString()}
            <small> Hz</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Volume</dt>
          <dd>
            {Math.round(volume * 100)}
            <small>%</small>
          </dd>
        </div>
      </div>

      {/* Which side should be making noise right now. */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(["left", "right"] as const).map((side) => (
          <div
            key={side}
            className="tool-panel flex items-center justify-center p-6 text-center transition-colors"
            style={
              channel === side || channel === "both"
                ? { background: "var(--accent-soft)", borderColor: "var(--color-orange)" }
                : undefined
            }
          >
            <span className="font-display text-[1.4rem] font-bold">
              {side === "left" ? "◀ Left" : "Right ▶"}
              <span className="mt-1 block text-[0.8rem] font-normal text-ink-faint">
                {channel === side || channel === "both" ? "should be audible" : "silent"}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="tool-cta" onClick={() => play("left")}>
          Play left
        </button>
        <button type="button" className="tool-cta" onClick={() => play("right")}>
          Play right
        </button>
        <button type="button" className="ctl" onClick={() => play("both")}>
          Both
        </button>
        <button type="button" className="ctl" aria-pressed={alternating} onClick={startAlternating}>
          Auto L / R
        </button>
        <button type="button" className="ctl" aria-pressed={sweeping} onClick={startSweep}>
          Sweep 20 Hz → 20 kHz
        </button>
        <button type="button" className="ctl" onClick={stopAll} disabled={!playing}>
          Stop
        </button>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="eyebrow">Tone frequency — {hz.toLocaleString()} Hz</span>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={hzToPos(hz)}
            onChange={(e) => setHz(posToHz(Number(e.target.value)))}
            disabled={sweeping}
            className="mt-2 w-full"
            aria-label="Tone frequency in hertz"
          />
          <span className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                className="ctl"
                style={{ padding: "0.3rem 0.6rem", fontSize: "0.76rem" }}
                aria-pressed={hz === p}
                onClick={() => setHz(p)}
                disabled={sweeping}
              >
                {p >= 1000 ? `${p / 1000}k` : p} Hz
              </button>
            ))}
          </span>
        </label>

        <label className="block">
          <span className="eyebrow">Volume — {Math.round(volume * 100)}%</span>
          <input
            type="range"
            min={0}
            max={0.6}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="mt-2 w-full"
            aria-label="Output volume"
          />
          <span className="mt-2 block text-[0.8rem] text-ink-faint">
            Capped well below full scale on purpose. If you can&apos;t hear a 440 Hz tone
            at 30%, the problem is the output device, not this test.
          </span>
        </label>
      </div>

      {sweeping && (
        <p className="tool-note mt-4">
          Sweeping upward. Note the number where the tone disappears — that&apos;s roughly
          the top of your hearing range with this device. Rattles and buzzes that appear
          at one frequency and vanish at the next usually mean a loose driver or case.
        </p>
      )}

      {unsupported && (
        <p className="tool-note mt-4">
          This browser doesn&apos;t support the Web Audio API, so tones can&apos;t be
          generated. Try Chrome, Edge, Safari or Firefox.
        </p>
      )}
    </div>
  );
}
