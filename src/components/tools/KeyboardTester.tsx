"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ *
 * Layout
 *
 * Every row is laid out on a 96-column grid where 1 key unit = 4 columns,
 * so 1.25u / 1.75u / 2.25u / 6.25u keys land on exact column boundaries.
 * Per row: main block 60 cols + 4 gap + nav cluster 12 + 4 gap + numpad 16.
 * Laptop mode drops the numpad and runs on 76 columns.
 *
 * Keys are identified by KeyboardEvent.code (the physical key) rather than
 * .key, so a QWERTZ/AZERTY board or a non-English layout still lights up the
 * right cap.
 * ------------------------------------------------------------------ */

type Cell =
  | { kind: "key"; code: string; label: string; cols: number; rows?: number }
  | { kind: "gap"; cols: number };

const k = (code: string, label: string, cols = 4, rows?: number): Cell => ({
  kind: "key",
  code,
  label,
  cols,
  rows,
});
const gap = (cols: number): Cell => ({ kind: "gap", cols });

const letters = (s: string) => s.split("").map((c) => k(`Key${c}`, c));

/** Main block — 60 columns per row. */
const MAIN: Cell[][] = [
  [
    k("Escape", "Esc"),
    gap(4),
    k("F1", "F1"), k("F2", "F2"), k("F3", "F3"), k("F4", "F4"),
    gap(2),
    k("F5", "F5"), k("F6", "F6"), k("F7", "F7"), k("F8", "F8"),
    gap(2),
    k("F9", "F9"), k("F10", "F10"), k("F11", "F11"), k("F12", "F12"),
  ],
  [
    k("Backquote", "`"),
    k("Digit1", "1"), k("Digit2", "2"), k("Digit3", "3"), k("Digit4", "4"),
    k("Digit5", "5"), k("Digit6", "6"), k("Digit7", "7"), k("Digit8", "8"),
    k("Digit9", "9"), k("Digit0", "0"),
    k("Minus", "-"), k("Equal", "="),
    k("Backspace", "Backspace", 8),
  ],
  [
    k("Tab", "Tab", 6),
    ...letters("QWERTYUIOP"),
    k("BracketLeft", "["), k("BracketRight", "]"),
    k("Backslash", "\\", 6),
  ],
  [
    k("CapsLock", "Caps", 7),
    ...letters("ASDFGHJKL"),
    k("Semicolon", ";"), k("Quote", "'"),
    k("Enter", "Enter", 9),
  ],
  [
    k("ShiftLeft", "Shift", 9),
    ...letters("ZXCVBNM"),
    k("Comma", ","), k("Period", "."), k("Slash", "/"),
    k("ShiftRight", "Shift", 11),
  ],
  [
    k("ControlLeft", "Ctrl", 5),
    k("MetaLeft", "Win", 5),
    k("AltLeft", "Alt", 5),
    k("Space", "Space", 25),
    k("AltRight", "Alt", 5),
    k("MetaRight", "Win", 5),
    k("ContextMenu", "Menu", 5),
    k("ControlRight", "Ctrl", 5),
  ],
];

/** Navigation cluster — 12 columns per row. */
const NAV: Cell[][] = [
  [k("PrintScreen", "PrtSc"), k("ScrollLock", "ScrLk"), k("Pause", "Pause")],
  [k("Insert", "Ins"), k("Home", "Home"), k("PageUp", "PgUp")],
  [k("Delete", "Del"), k("End", "End"), k("PageDown", "PgDn")],
  [gap(12)],
  [gap(4), k("ArrowUp", "↑"), gap(4)],
  [k("ArrowLeft", "←"), k("ArrowDown", "↓"), k("ArrowRight", "→")],
];

/** Numpad — 16 columns per row; + and Enter are two rows tall. */
const NUMPAD: Cell[][] = [
  [gap(16)],
  [k("NumLock", "Num"), k("NumpadDivide", "/"), k("NumpadMultiply", "*"), k("NumpadSubtract", "−")],
  [k("Numpad7", "7"), k("Numpad8", "8"), k("Numpad9", "9"), k("NumpadAdd", "+", 4, 2)],
  [k("Numpad4", "4"), k("Numpad5", "5"), k("Numpad6", "6")],
  [k("Numpad1", "1"), k("Numpad2", "2"), k("Numpad3", "3"), k("NumpadEnter", "Enter", 4, 2)],
  [k("Numpad0", "0", 8), k("NumpadDecimal", ".")],
];

const MODIFIERS = new Set([
  "ControlLeft", "ControlRight", "AltLeft", "AltRight",
  "MetaLeft", "MetaRight", "ShiftLeft", "ShiftRight",
]);

/** Lock keys whose keyup is unreliable (macOS Caps Lock above all). */
const LOCKS = new Set(["CapsLock", "NumLock", "ScrollLock"]);

function buildRows(withNumpad: boolean): Cell[][] {
  return MAIN.map((row, i) =>
    withNumpad
      ? [...row, gap(4), ...NAV[i], gap(4), ...NUMPAD[i]]
      : [...row, gap(4), ...NAV[i]]
  );
}

const ROWS_FULL = buildRows(true);
const ROWS_LAPTOP = buildRows(false);

function keysOf(rows: Cell[][]) {
  const out: { code: string; label: string }[] = [];
  for (const row of rows) {
    for (const c of row) if (c.kind === "key") out.push({ code: c.code, label: c.label });
  }
  return out;
}

const KEYS_FULL = keysOf(ROWS_FULL);
const KEYS_LAPTOP = keysOf(ROWS_LAPTOP);
/** Every code the board can draw — anything else is reported as an extra key. */
const KNOWN = new Set(KEYS_FULL.map((x) => x.code));

/* ------------------------------------------------------------------ *
 * Client-only facts about the device.
 *
 * These are read through useSyncExternalStore rather than an effect: React
 * uses the server snapshot while hydrating and swaps in the real value
 * straight after, so there is no hydration mismatch and no extra render pass
 * fighting the reveal animation.
 * ------------------------------------------------------------------ */

const neverChanges = () => () => {};

/** Mac and iOS caps read "Cmd"/"Opt", not "Win"/"Alt". */
function useIsMac() {
  return useSyncExternalStore(
    neverChanges,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
    () => false
  );
}

const COARSE = "(pointer: coarse)";
const FINE = "(pointer: fine)";

const subscribePointer = (onChange: () => void) => {
  const coarse = window.matchMedia(COARSE);
  const fine = window.matchMedia(FINE);
  coarse.addEventListener("change", onChange);
  fine.addEventListener("change", onChange);
  return () => {
    coarse.removeEventListener("change", onChange);
    fine.removeEventListener("change", onChange);
  };
};

/** True when the only pointer is a finger — i.e. no physical keyboard yet.
 *  Pairing a Bluetooth keyboard flips the media query, so this stays live. */
function useNoPhysicalKeyboard() {
  return useSyncExternalStore(
    subscribePointer,
    () => window.matchMedia(COARSE).matches && !window.matchMedia(FINE).matches,
    () => false
  );
}

export default function KeyboardTester() {
  const [withNumpad, setWithNumpad] = useState(true);
  const [capture, setCapture] = useState(true);
  const [tested, setTested] = useState<Set<string>>(() => new Set());
  const [down, setDown] = useState<Set<string>>(() => new Set());
  const [extras, setExtras] = useState<string[]>([]);
  const [last, setLast] = useState<{ code: string; key: string; location: number } | null>(null);
  const [maxDown, setMaxDown] = useState(0);
  const isMac = useIsMac();
  const noKeyboard = useNoPhysicalKeyboard();

  /* Live source of truth for held keys; state mirrors it for rendering. */
  const heldRef = useRef<Set<string>>(new Set());

  const syncDown = useCallback(() => setDown(new Set(heldRef.current)), []);

  const releaseAll = useCallback(() => {
    if (heldRef.current.size === 0) return;
    heldRef.current.clear();
    syncDown();
  }, [syncDown]);

  const reset = useCallback(() => {
    heldRef.current.clear();
    setDown(new Set());
    setTested(new Set());
    setExtras([]);
    setLast(null);
    setMaxDown(0);
  }, []);

  useEffect(() => {
    if (!capture) {
      releaseAll();
      return;
    }

    const lockTimers = new Map<string, number>();

    const codeOf = (e: KeyboardEvent) => e.code || `Unknown(${e.keyCode})`;

    /* Swallow the key so Tab, Space, arrows and F-keys don't act on the page —
       but always let a real Ctrl/Cmd combo through, so the visitor can still
       reload, switch tabs or close the page while capture is on. */
    const swallow = (e: KeyboardEvent, code: string) => {
      const isShortcut = (e.ctrlKey || e.metaKey) && !MODIFIERS.has(code);
      if (!isShortcut) e.preventDefault();
    };

    const onDown = (e: KeyboardEvent) => {
      const code = codeOf(e);
      swallow(e, code);
      if (e.repeat) return;

      setLast({ code, key: e.key, location: e.location });

      if (!heldRef.current.has(code)) {
        heldRef.current.add(code);
        syncDown();
        setMaxDown((m) => Math.max(m, heldRef.current.size));
      }
      setTested((prev) => (prev.has(code) ? prev : new Set(prev).add(code)));
      if (!KNOWN.has(code)) {
        setExtras((prev) => (prev.includes(code) ? prev : [...prev, code]));
      }

      if (LOCKS.has(code)) {
        const existing = lockTimers.get(code);
        if (existing) window.clearTimeout(existing);
        lockTimers.set(
          code,
          window.setTimeout(() => {
            if (heldRef.current.delete(code)) syncDown();
          }, 500)
        );
      }
    };

    const onUp = (e: KeyboardEvent) => {
      const code = codeOf(e);
      swallow(e, code);
      if (heldRef.current.delete(code)) syncDown();
    };

    /* Alt-tab, window switch or a tab change leaves keys logically stuck. */
    const onBlur = () => releaseAll();
    const onVisibility = () => {
      if (document.hidden) releaseAll();
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      lockTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [capture, releaseAll, syncDown]);

  const rows = withNumpad ? ROWS_FULL : ROWS_LAPTOP;
  const keys = withNumpad ? KEYS_FULL : KEYS_LAPTOP;
  const columns = withNumpad ? 96 : 76;

  const untested = useMemo(
    () => keys.filter((x) => !tested.has(x.code)),
    [keys, tested]
  );
  const okCount = keys.length - untested.length;
  const pct = Math.round((okCount / keys.length) * 100);

  const label = useCallback(
    (cellLabel: string) => {
      if (!isMac) return cellLabel;
      if (cellLabel === "Win") return "Cmd";
      if (cellLabel === "Alt") return "Opt";
      return cellLabel;
    },
    [isMac]
  );

  /* In the untested list a bare "7" or "Shift" is ambiguous — the board has two
     of each — so name which one is still missing. */
  const listLabel = useCallback(
    (code: string, cellLabel: string) => {
      const base = label(cellLabel);
      if (code.startsWith("Numpad")) return `Num ${base}`;
      if (MODIFIERS.has(code)) return `${code.endsWith("Left") ? "L" : "R"} ${base}`;
      return base;
    },
    [label]
  );

  return (
    <div>
      {/* ---- readout ---- */}
      <dl className="stat-grid">
        <div className="stat-cell">
          <dt>Keys confirmed</dt>
          <dd>
            {okCount}
            <small> / {keys.length}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Held now</dt>
          <dd>
            {down.size}
            <small> max {maxDown}</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Last key</dt>
          <dd style={{ fontSize: "1.05rem", wordBreak: "break-all" }}>
            {last ? last.code : <span className="text-ink-faint">—</span>}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Character</dt>
          <dd style={{ fontSize: "1.05rem" }}>
            {last ? (last.key === " " ? "Space" : last.key) : <span className="text-ink-faint">—</span>}
          </dd>
        </div>
      </dl>

      <div className="meter mt-2" role="presentation">
        <i style={{ width: `${pct}%` }} />
      </div>

      <p className="sr-only" aria-live="polite">
        {okCount} of {keys.length} keys confirmed working.
      </p>

      {/* ---- controls ---- */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="ctl" onClick={reset}>
          Reset test
        </button>
        <button
          type="button"
          className="ctl"
          aria-pressed={!withNumpad}
          onClick={() => setWithNumpad((v) => !v)}
        >
          {withNumpad ? "Laptop layout (no numpad)" : "Full 104-key layout"}
        </button>
        <button
          type="button"
          className="ctl"
          aria-pressed={!capture}
          onClick={(e) => {
            setCapture((v) => !v);
            e.currentTarget.blur();
          }}
        >
          {capture ? "Pause capture" : "Resume capture"}
        </button>
        <span className="text-[0.8rem] text-ink-faint">
          {capture
            ? "Press every key. Orange = working."
            : "Capture paused — the page responds to your keyboard normally."}
        </span>
      </div>

      {noKeyboard && (
        <p className="mt-4 border border-line bg-surface p-3 text-[0.88rem] text-ink-dim">
          You&apos;re on a touch device. An on-screen keyboard can&apos;t be tested this
          way — open this page on a laptop or desktop, or pair a Bluetooth
          keyboard to this device and it will light up below.
        </p>
      )}

      {/* ---- the board ---- */}
      <div className="kb-scroll mt-5">
        <div className="kb-sizer">
          <div
            className="kb-grid"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            aria-hidden="true"
          >
            {rows.map((row, ri) =>
              row.map((cell, ci) =>
                cell.kind === "gap" ? (
                  <div key={`g${ri}-${ci}`} style={{ gridColumn: `span ${cell.cols}` }} />
                ) : (
                  <div
                    key={cell.code}
                    className="kb-key"
                    data-state={
                      down.has(cell.code) ? "down" : tested.has(cell.code) ? "tested" : undefined
                    }
                    data-w={
                      cell.cols >= 6
                        ? "wide"
                        : cell.label.length >= 4
                          ? "tiny"
                          : undefined
                    }
                    style={{
                      gridColumn: `span ${cell.cols}`,
                      gridRow: cell.rows ? `span ${cell.rows}` : undefined,
                    }}
                  >
                    {label(cell.label)}
                  </div>
                )
              )
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-[0.78rem] text-ink-faint md:hidden">
        Scroll the keyboard sideways to see the number pad.
      </p>

      {/* ---- results ---- */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="border border-line bg-surface p-4">
          <p className="eyebrow">Not pressed yet ({untested.length})</p>
          {untested.length === 0 ? (
            <p className="mt-2 text-[0.92rem] text-ink">
              Every key on this layout registered. Your keyboard is working.
            </p>
          ) : (
            <p className="mt-2 text-[0.88rem] leading-relaxed text-ink-dim">
              {untested.map((x) => listLabel(x.code, x.label)).join(" · ")}
            </p>
          )}
          <p className="mt-3 text-[0.78rem] text-ink-faint">
            A key that stays grey after a firm press is the one to investigate.
          </p>
        </div>

        <div className="border border-line bg-surface p-4">
          <p className="eyebrow">Extra keys detected ({extras.length})</p>
          {extras.length === 0 ? (
            <p className="mt-2 text-[0.88rem] text-ink-dim">
              Nothing yet. Media, Fn and macro keys that aren&apos;t on the standard
              board will be listed here when you press them.
            </p>
          ) : (
            <p className="mt-2 text-[0.88rem] leading-relaxed text-ink-dim">
              {extras.join(" · ")}
            </p>
          )}
          {last && (
            <p className="mt-3 text-[0.78rem] text-ink-faint">
              Last event — code: {last.code} · key: {last.key === " " ? "Space" : last.key} ·
              location: {last.location}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
