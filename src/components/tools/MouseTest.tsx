"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** MouseEvent.button → readable name. */
const BUTTONS: Record<number, string> = {
  0: "Left",
  1: "Middle (wheel)",
  2: "Right",
  3: "Back (side)",
  4: "Forward (side)",
};

/** Two presses closer together than this from one physical click = worn switch. */
const CHATTER_MS = 80;

export default function MouseTest() {
  const [down, setDown] = useState<number[]>([]);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [wheel, setWheel] = useState({ up: 0, down: 0, left: 0, right: 0 });
  const [lastGap, setLastGap] = useState<number | null>(null);
  const [minGap, setMinGap] = useState<number | null>(null);
  const [chatter, setChatter] = useState(0);
  const [cps, setCps] = useState(0);

  const padRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<HTMLSpanElement | null>(null);
  const lastDownAt = useRef<Record<number, number>>({});
  const clickTimes = useRef<number[]>([]);
  const cpsTimer = useRef<number | null>(null);

  const reset = useCallback(() => {
    setDown([]);
    setCounts({});
    setWheel({ up: 0, down: 0, left: 0, right: 0 });
    setLastGap(null);
    setMinGap(null);
    setChatter(0);
    setCps(0);
    lastDownAt.current = {};
    clickTimes.current = [];
    if (posRef.current) posRef.current.textContent = "—";
  }, []);

  useEffect(() => {
    const pad = padRef.current;
    if (!pad) return;

    const onDown = (e: MouseEvent) => {
      // Side buttons would otherwise navigate the page back/forward.
      if (e.button > 2) e.preventDefault();

      const now = performance.now();
      const prev = lastDownAt.current[e.button];
      if (prev != null) {
        const gap = now - prev;
        setLastGap(Math.round(gap));
        setMinGap((m) => (m == null || gap < m ? Math.round(gap) : m));
        if (gap < CHATTER_MS) setChatter((c) => c + 1);
      }
      lastDownAt.current[e.button] = now;

      setDown((d) => (d.includes(e.button) ? d : [...d, e.button]));
      setCounts((c) => ({ ...c, [e.button]: (c[e.button] ?? 0) + 1 }));

      clickTimes.current = [...clickTimes.current.filter((t) => now - t < 1000), now];
      setCps(clickTimes.current.length);

      if (cpsTimer.current) window.clearTimeout(cpsTimer.current);
      cpsTimer.current = window.setTimeout(() => setCps(0), 1100);
    };

    const onUp = (e: MouseEvent) => {
      setDown((d) => d.filter((b) => b !== e.button));
    };

    const onMove = (e: MouseEvent) => {
      // High-frequency: write straight to the DOM instead of re-rendering.
      const rect = pad.getBoundingClientRect();
      if (posRef.current) {
        posRef.current.textContent = `${Math.round(e.clientX - rect.left)}, ${Math.round(
          e.clientY - rect.top
        )}`;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); // don't scroll the page while testing the wheel
      setWheel((w) => ({
        up: w.up + (e.deltaY < 0 ? 1 : 0),
        down: w.down + (e.deltaY > 0 ? 1 : 0),
        left: w.left + (e.deltaX < 0 ? 1 : 0),
        right: w.right + (e.deltaX > 0 ? 1 : 0),
      }));
    };

    const swallow = (e: Event) => e.preventDefault();

    pad.addEventListener("mousedown", onDown);
    pad.addEventListener("mousemove", onMove);
    pad.addEventListener("contextmenu", swallow); // so right-click is testable
    pad.addEventListener("auxclick", swallow); // so middle-click doesn't paste/scroll
    pad.addEventListener("wheel", onWheel, { passive: false });
    // Release anywhere, so a drag that ends off the pad doesn't stick.
    window.addEventListener("mouseup", onUp);

    return () => {
      pad.removeEventListener("mousedown", onDown);
      pad.removeEventListener("mousemove", onMove);
      pad.removeEventListener("contextmenu", swallow);
      pad.removeEventListener("auxclick", swallow);
      pad.removeEventListener("wheel", onWheel);
      window.removeEventListener("mouseup", onUp);
      if (cpsTimer.current) window.clearTimeout(cpsTimer.current);
    };
  }, []);

  const on = (b: number) => (down.includes(b) ? "1" : counts[b] ? "2" : undefined);
  const tested = Object.keys(counts).length;
  const wheelUsed = wheel.up + wheel.down + wheel.left + wheel.right;

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Buttons seen</dt>
          <dd>
            {tested}
            <small> of 5 possible</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Clicks / second</dt>
          <dd>{cps}</dd>
        </div>
        <div className="stat-cell">
          <dt>Gap between clicks</dt>
          <dd>
            {lastGap ?? "—"}
            <small>{minGap != null ? ` ms · fastest ${minGap}` : " ms"}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Wheel steps</dt>
          <dd>{wheelUsed}</dd>
        </div>
      </div>

      <div
        ref={padRef}
        className="tool-panel mt-4 flex flex-col items-center gap-5 p-6 sm:flex-row sm:items-start sm:justify-center sm:gap-10"
        style={{ userSelect: "none", WebkitUserSelect: "none", cursor: "default", minHeight: 260 }}
        role="application"
        aria-label="Mouse test area — click the buttons and scroll the wheel inside this box"
      >
        <svg className="mouse-svg" viewBox="0 0 100 145" aria-hidden="true">
          <path className="part" data-on={on(0)} d="M48 6H30C18 6 10 18 10 32v24h38z" />
          <path className="part" data-on={on(2)} d="M52 6h18c12 0 20 12 20 26v24H52z" />
          <path className="part" d="M10 60v44c0 22 18 36 40 36s40-14 40-36V60z" />
          <rect className="part" data-on={on(1)} x="44" y="12" width="12" height="26" rx="6" />
          <rect className="part" data-on={on(3)} x="1" y="44" width="7" height="15" rx="3.5" />
          <rect className="part" data-on={on(4)} x="1" y="63" width="7" height="15" rx="3.5" />
        </svg>

        <div className="w-full max-w-[320px]">
          <p className="eyebrow">Buttons</p>
          <ul className="mt-2 list-none text-[0.9rem]">
            {Object.entries(BUTTONS).map(([key, label]) => {
              const b = Number(key);
              const n = counts[b] ?? 0;
              const state = down.includes(b)
                ? "held"
                : n
                  ? `${n} ${n === 1 ? "click" : "clicks"}`
                  : "not yet";
              return (
                <li
                  key={key}
                  className="flex justify-between gap-3 border-b border-line py-1.5"
                  style={counts[b] ? { color: "var(--color-ink)" } : { color: "var(--color-ink-faint)" }}
                >
                  <span>{label}</span>
                  <span style={down.includes(b) ? { color: "var(--color-orange)", fontWeight: 700 } : undefined}>
                    {state}
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="eyebrow mt-4">Scroll wheel</p>
          <p className="mt-1 text-[0.88rem] text-ink-dim">
            Up {wheel.up} · Down {wheel.down}
            {wheel.left + wheel.right > 0 && ` · Left ${wheel.left} · Right ${wheel.right}`}
          </p>
          <p className="mt-3 text-[0.82rem] text-ink-faint">
            Cursor in box: <span ref={posRef}>—</span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="ctl" onClick={reset}>
          Reset test
        </button>
        <span className="text-[0.82rem] text-ink-faint">
          Click inside the box above. Right-click and middle-click are captured, so no
          menu opens.
        </span>
      </div>

      {chatter > 0 && (
        <p className="tool-note mt-4">
          <strong className="text-ink">Possible double-click fault.</strong> {chatter}{" "}
          {chatter === 1 ? "press was" : "presses were"} registered less than {CHATTER_MS} ms
          after the previous one. If you weren&apos;t deliberately clicking that fast, the
          switch is worn and is firing twice per press — the classic symptom of a mouse
          that drags files when you meant to click once.
        </p>
      )}

      {tested > 0 && chatter === 0 && wheelUsed > 0 && (
        <p className="mt-4 text-[0.9rem] text-ink">
          No chatter detected across {Object.values(counts).reduce((a, b) => a + b, 0)}{" "}
          clicks, and the wheel is reporting steps in both directions.
        </p>
      )}
    </div>
  );
}
