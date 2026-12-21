"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ *
 * The Gamepad API has no button events — you must read the pad's state
 * every frame — so this polls inside requestAnimationFrame and writes the
 * fast-moving parts (sticks, triggers, button lights) straight to the DOM.
 * Only slow state (connection, which buttons have been confirmed, test
 * results) goes through React, which keeps INP low.
 * ------------------------------------------------------------------ */

/** Standard mapping: [Xbox label, PlayStation label]. */
const BUTTONS: [string, string][] = [
  ["A", "Cross ✕"],
  ["B", "Circle ○"],
  ["X", "Square □"],
  ["Y", "Triangle △"],
  ["LB", "L1"],
  ["RB", "R1"],
  ["LT", "L2"],
  ["RT", "R2"],
  ["View", "Share"],
  ["Menu", "Options"],
  ["L-stick click", "L3"],
  ["R-stick click", "R3"],
  ["D-pad ↑", "D-pad ↑"],
  ["D-pad ↓", "D-pad ↓"],
  ["D-pad ←", "D-pad ←"],
  ["D-pad →", "D-pad →"],
  ["Guide", "PS button"],
];

/** Indices whose value is analog on most controllers. */
const TRIGGERS = [6, 7];

const DRIFT_MS = 3000;
/** Below this, a resting stick is effectively centred. */
const DRIFT_OK = 0.02;
/** Above this, drift is bad enough to affect aiming and menus. */
const DRIFT_BAD = 0.08;

type Family = "playstation" | "xbox" | "generic";

function familyOf(id: string): Family {
  // Xbox is checked first on purpose: Chrome reports a DualShock 4 as the bare
  // string "Wireless Controller", but an Xbox pad is "Xbox Wireless
  // Controller" — so the loose match has to come last or Xbox pads get
  // PlayStation labels.
  if (/xbox|xinput|x-box|045e/i.test(id)) return "xbox";
  if (/dualsense|dualshock|playstation|054c/i.test(id)) return "playstation";
  if (/wireless controller/i.test(id)) return "playstation";
  return "generic";
}

type DriftResult = {
  left: { max: number; x: number; y: number };
  right: { max: number; x: number; y: number };
  samples: number;
};

type PadInfo = {
  index: number;
  id: string;
  mapping: string;
  buttons: number;
  axes: number;
  rumble: boolean;
};

const verdict = (max: number) =>
  max <= DRIFT_OK ? "clean" : max <= DRIFT_BAD ? "slight" : "bad";

/* Read once on the client without an effect: React uses the server snapshot
   while hydrating, then the real value. */
const neverChanges = () => () => {};
const useGamepadSupport = () =>
  useSyncExternalStore(
    neverChanges,
    () => typeof navigator.getGamepads === "function",
    () => true
  );

export default function GamepadTester() {
  const [pads, setPads] = useState<PadInfo[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState<Set<number>>(() => new Set());
  const [drift, setDrift] = useState<DriftResult | null>(null);
  const [driftRunning, setDriftRunning] = useState(false);
  const [rumbling, setRumbling] = useState(false);
  const supported = useGamepadSupport();

  const activeRef = useRef<number | null>(null);
  const btnRefs = useRef<(HTMLElement | null)[]>([]);
  const trigRefs = useRef<Record<number, HTMLElement | null>>({});
  const trigValRefs = useRef<Record<number, HTMLElement | null>>({});
  const stickRefs = useRef<(HTMLElement | null)[]>([]);
  const axisRefs = useRef<(HTMLElement | null)[]>([]);

  const driftRef = useRef<{
    until: number;
    maxL: number;
    maxR: number;
    sumLX: number;
    sumLY: number;
    sumRX: number;
    sumRY: number;
    n: number;
  } | null>(null);

  const info = pads.find((p) => p.index === active) ?? null;
  const family = info ? familyOf(info.id) : "generic";
  const label = (i: number) => {
    const pair = BUTTONS[i];
    if (!pair) return `Button ${i}`;
    return family === "playstation" ? pair[1] : pair[0];
  };

  const readPads = useCallback(() => {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    const found: PadInfo[] = [];
    for (const p of list) {
      if (!p) continue;
      found.push({
        index: p.index,
        id: p.id,
        mapping: p.mapping || "non-standard",
        buttons: p.buttons.length,
        axes: p.axes.length,
        rumble: !!(p as Gamepad & { vibrationActuator?: unknown }).vibrationActuator,
      });
    }
    setPads(found);
    if (found.length > 0 && (activeRef.current == null || !found.some((f) => f.index === activeRef.current))) {
      activeRef.current = found[0].index;
      setActive(found[0].index);
    }
    if (found.length === 0 && activeRef.current != null) {
      activeRef.current = null;
      setActive(null);
    }
    return found;
  }, []);

  useEffect(() => {
    if (!navigator.getGamepads) return;
    let raf = 0;

    const onConnect = () => readPads();
    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onConnect);

    let lastCount = -1;
    let lastFresh = 0;

    const poll = (t: number) => {
      // Chrome hands back fresh snapshots each call, so re-read every frame.
      const list = navigator.getGamepads ? navigator.getGamepads() : [];
      const live = Array.from(list).filter(Boolean) as Gamepad[];

      // Only touch React state when the set of pads actually changes, or
      // occasionally, so polling stays cheap.
      if (live.length !== lastCount || t - lastFresh > 1000) {
        lastCount = live.length;
        lastFresh = t;
        readPads();
      }

      const pad =
        live.find((p) => p.index === activeRef.current) ?? live[0] ?? null;

      if (pad) {
        // ---- buttons: paint, and remember which ones have been pressed ----
        for (let i = 0; i < pad.buttons.length; i++) {
          const b = pad.buttons[i];
          const on = b.pressed || b.value > 0.12;
          const el = btnRefs.current[i];
          if (el) {
            const want = on ? "1" : el.dataset.seen === "1" ? "2" : "";
            if (el.dataset.on !== want) el.dataset.on = want;
          }
          if (on && el && el.dataset.seen !== "1") {
            el.dataset.seen = "1";
            setConfirmed((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
          }
        }

        // ---- analog triggers ----
        for (const i of TRIGGERS) {
          const v = pad.buttons[i]?.value ?? 0;
          const bar = trigRefs.current[i];
          if (bar) bar.style.transform = `scaleX(${v.toFixed(3)})`;
          const num = trigValRefs.current[i];
          if (num) num.textContent = v.toFixed(2);
        }

        // ---- sticks ----
        const ax = pad.axes;
        for (let s = 0; s < 2; s++) {
          const x = ax[s * 2] ?? 0;
          const y = ax[s * 2 + 1] ?? 0;
          const dot = stickRefs.current[s];
          if (dot) {
            // 42% keeps the dot inside the pad at full deflection
            dot.style.transform = `translate(${(x * 42).toFixed(1)}%, ${(y * 42).toFixed(1)}%)`;
          }
          const out = axisRefs.current[s];
          if (out) out.textContent = `${x.toFixed(3)}, ${y.toFixed(3)}`;
        }

        // ---- drift sampling ----
        const d = driftRef.current;
        if (d) {
          const lx = ax[0] ?? 0;
          const ly = ax[1] ?? 0;
          const rx = ax[2] ?? 0;
          const ry = ax[3] ?? 0;
          d.maxL = Math.max(d.maxL, Math.hypot(lx, ly));
          d.maxR = Math.max(d.maxR, Math.hypot(rx, ry));
          d.sumLX += lx;
          d.sumLY += ly;
          d.sumRX += rx;
          d.sumRY += ry;
          d.n++;

          if (performance.now() >= d.until) {
            const n = Math.max(1, d.n);
            setDrift({
              left: { max: d.maxL, x: d.sumLX / n, y: d.sumLY / n },
              right: { max: d.maxR, x: d.sumRX / n, y: d.sumRY / n },
              samples: d.n,
            });
            setDriftRunning(false);
            driftRef.current = null;
          }
        }
      }

      raf = requestAnimationFrame(poll);
    };

    raf = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("gamepadconnected", onConnect);
      window.removeEventListener("gamepaddisconnected", onConnect);
    };
  }, [readPads]);

  const startDrift = useCallback(() => {
    setDrift(null);
    setDriftRunning(true);
    driftRef.current = {
      until: performance.now() + DRIFT_MS,
      maxL: 0,
      maxR: 0,
      sumLX: 0,
      sumLY: 0,
      sumRX: 0,
      sumRY: 0,
      n: 0,
    };
  }, []);

  const rumble = useCallback(async () => {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(list).find((p) => p && p.index === activeRef.current) as
      | (Gamepad & {
          vibrationActuator?: {
            playEffect?: (t: string, o: Record<string, number>) => Promise<string>;
          };
        })
      | undefined;
    const actuator = pad?.vibrationActuator;
    if (!actuator?.playEffect) return;
    setRumbling(true);
    try {
      await actuator.playEffect("dual-rumble", {
        startDelay: 0,
        duration: 900,
        weakMagnitude: 0.7,
        strongMagnitude: 1,
      });
    } catch {
      /* some pads reject the effect type; nothing to recover */
    }
    window.setTimeout(() => setRumbling(false), 950);
  }, []);

  const reset = useCallback(() => {
    setConfirmed(new Set());
    setDrift(null);
    setDriftRunning(false);
    driftRef.current = null;
    btnRefs.current.forEach((el) => {
      if (el) {
        delete el.dataset.seen;
        el.dataset.on = "";
      }
    });
  }, []);

  const buttonCount = info?.buttons ?? BUTTONS.length;
  const shown = Math.max(buttonCount, BUTTONS.length);

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Controller</dt>
          <dd style={{ fontSize: "1.05rem" }}>
            {info ? (family === "playstation" ? "PlayStation" : family === "xbox" ? "Xbox" : "Detected") : "None"}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Buttons confirmed</dt>
          <dd>
            {confirmed.size}
            <small> / {buttonCount}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Axes</dt>
          <dd>{info?.axes ?? "—"}</dd>
        </div>
        <div className="stat-cell">
          <dt>Vibration</dt>
          <dd style={{ fontSize: "1.05rem" }}>
            {info ? (info.rumble ? "Supported" : "Not exposed") : "—"}
          </dd>
        </div>
      </div>

      {!supported && (
        <p className="tool-note mt-4">
          This browser doesn&apos;t support the Gamepad API. Chrome, Edge, Firefox and
          Safari all do — try one of those.
        </p>
      )}

      {supported && !info && (
        <p className="tool-note mt-4">
          <strong className="text-ink">No controller detected yet.</strong> Plug it in or
          pair it over Bluetooth, then <strong>press any button on the controller</strong>.
          Browsers deliberately hide gamepads until you press something, so nothing appears
          until that first press.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="ctl" onClick={reset}>
          Reset test
        </button>
        <button
          type="button"
          className="ctl"
          onClick={rumble}
          disabled={!info?.rumble || rumbling}
          aria-pressed={rumbling}
        >
          {rumbling ? "Vibrating…" : "Test vibration"}
        </button>
        <button
          type="button"
          className="ctl"
          onClick={startDrift}
          disabled={!info || driftRunning}
          aria-pressed={driftRunning}
        >
          {driftRunning ? "Measuring drift…" : "Run stick drift test"}
        </button>
        {pads.length > 1 && (
          <label className="flex items-center gap-2 text-[0.82rem] text-ink-faint">
            Controller
            <select
              className="input"
              style={{ width: "auto", padding: "0.4rem 0.6rem", fontSize: "0.85rem" }}
              value={active ?? ""}
              onChange={(e) => {
                const n = Number(e.target.value);
                activeRef.current = n;
                setActive(n);
                reset();
              }}
            >
              {pads.map((p) => (
                <option key={p.index} value={p.index}>
                  {p.index + 1}: {p.id.slice(0, 34)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {driftRunning && (
        <p className="tool-note mt-4">
          <strong className="text-ink">Take your thumbs off both sticks</strong> and leave
          the controller flat for three seconds.
        </p>
      )}

      {/* ---- sticks ---- */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {["Left stick", "Right stick"].map((name, s) => (
          <div key={name} className="tool-panel p-4">
            <p className="eyebrow">{name}</p>
            <div className="stick-pad mt-3">
              <span className="stick-cross" aria-hidden="true" />
              <span
                className="stick-dot"
                ref={(el) => {
                  stickRefs.current[s] = el;
                }}
              />
            </div>
            <p className="mt-2 text-[0.8rem] text-ink-faint">
              X, Y:{" "}
              <span
                ref={(el) => {
                  axisRefs.current[s] = el;
                }}
              >
                0.000, 0.000
              </span>
            </p>
          </div>
        ))}
      </div>

      {/* ---- analog triggers ---- */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {TRIGGERS.map((i) => (
          <div key={i} className="tool-panel p-4">
            <p className="eyebrow">
              {label(i)} — analog{" "}
              <span
                ref={(el) => {
                  trigValRefs.current[i] = el;
                }}
                className="text-ink"
              >
                0.00
              </span>
            </p>
            <div className="level mt-2">
              <i
                ref={(el) => {
                  trigRefs.current[i] = el;
                }}
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* ---- buttons ---- */}
      <p className="eyebrow mt-6">Buttons — press each one</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: shown }, (_, i) => (
          <div
            key={i}
            className="pad-btn"
            data-on=""
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
          >
            <b>{label(i)}</b>
            <span>{i}</span>
          </div>
        ))}
      </div>

      {/* ---- drift result ---- */}
      {drift && (
        <div className="tool-panel mt-6 p-4">
          <p className="eyebrow">Stick drift result</p>
          <table className="mt-2 w-full text-[0.9rem]">
            <thead>
              <tr className="text-left text-ink-faint">
                <th className="py-1">Stick</th>
                <th className="py-1">Worst deflection at rest</th>
                <th className="py-1">Resting centre</th>
                <th className="py-1">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {([["Left", drift.left], ["Right", drift.right]] as const).map(([n, d]) => {
                const v = verdict(d.max);
                return (
                  <tr key={n} className="border-t border-line">
                    <td className="py-1.5">{n}</td>
                    <td className="py-1.5">{d.max.toFixed(3)}</td>
                    <td className="py-1.5">
                      {d.x.toFixed(3)}, {d.y.toFixed(3)}
                    </td>
                    <td
                      className="py-1.5"
                      style={{ color: v === "bad" ? "var(--color-orange)" : undefined }}
                    >
                      {v === "clean" && "No drift"}
                      {v === "slight" && "Slight — within deadzone"}
                      {v === "bad" && "Drifting"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[0.86rem] leading-relaxed text-ink-dim">
            {verdict(Math.max(drift.left.max, drift.right.max)) === "bad"
              ? "One or both sticks are reporting movement while untouched. In a game this shows up as the camera creeping or your character walking on its own. Drift this size is a worn potentiometer and it gets worse — see the fixes below."
              : verdict(Math.max(drift.left.max, drift.right.max)) === "slight"
                ? "A small resting offset like this is normal and games ignore it via their deadzone. Nothing to fix."
                : "Both sticks return cleanly to centre. No drift."}{" "}
            Measured from {drift.samples} samples over three seconds.
          </p>
        </div>
      )}

      {info && (
        <p className="mt-4 text-[0.8rem] text-ink-faint">
          Reported as: {info.id} · mapping: {info.mapping} · {info.buttons} buttons,{" "}
          {info.axes} axes. Nothing about your controller or your inputs is uploaded.
        </p>
      )}
    </div>
  );
}
