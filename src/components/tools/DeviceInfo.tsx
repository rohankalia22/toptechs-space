"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

type Row = [label: string, value: string];
type Section = { title: string; rows: Row[] };

const mq = (q: string) => {
  try {
    return window.matchMedia(q).matches;
  } catch {
    return false;
  }
};

const yes = (b: boolean) => (b ? "Yes" : "No");

function compute(): Section[] {
  const s = window.screen;
  const dpr = window.devicePixelRatio || 1;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; downlink?: number; saveData?: boolean };
    userAgentData?: { platform?: string; mobile?: boolean; brands?: { brand: string; version: string }[] };
  };

  const gamut = mq("(color-gamut: rec2020)")
    ? "Rec. 2020 (widest)"
    : mq("(color-gamut: p3)")
      ? "Display P3 (wide)"
      : mq("(color-gamut: srgb)")
        ? "sRGB (standard)"
        : "Unknown";

  const brands = nav.userAgentData?.brands
    ?.filter((b) => !/Not.A.Brand/i.test(b.brand))
    .map((b) => `${b.brand} ${b.version}`)
    .join(", ");

  return [
    {
      title: "Display",
      rows: [
        ["Screen resolution (CSS px)", `${s.width} × ${s.height}`],
        ["Physical resolution", `${Math.round(s.width * dpr)} × ${Math.round(s.height * dpr)}`],
        ["Device pixel ratio", `${dpr}×`],
        ["Browser viewport", `${window.innerWidth} × ${window.innerHeight}`],
        ["Usable screen area", `${s.availWidth} × ${s.availHeight}`],
        ["Colour depth", `${s.colorDepth}-bit`],
        ["Colour gamut", gamut],
        ["High dynamic range", yes(mq("(dynamic-range: high)"))],
        ["Orientation", s.orientation?.type?.replace("-", " ") ?? "Not reported"],
      ],
    },
    {
      title: "Input",
      rows: [
        ["Max touch points", String(nav.maxTouchPoints ?? 0)],
        ["Touch screen", yes((nav.maxTouchPoints ?? 0) > 0)],
        ["Fine pointer (mouse/trackpad)", yes(mq("(pointer: fine)"))],
        ["Coarse pointer (finger)", yes(mq("(pointer: coarse)"))],
        ["Hover capable", yes(mq("(hover: hover)"))],
      ],
    },
    {
      title: "System",
      rows: [
        ["CPU threads", String(nav.hardwareConcurrency ?? "Not reported")],
        ["Device memory", nav.deviceMemory ? `≥ ${nav.deviceMemory} GB` : "Not reported"],
        ["Platform", nav.userAgentData?.platform || nav.platform || "Not reported"],
        ["Mobile device", nav.userAgentData ? yes(!!nav.userAgentData.mobile) : "Not reported"],
        ["Network type", nav.connection?.effectiveType?.toUpperCase() ?? "Not reported"],
        [
          "Downlink estimate",
          nav.connection?.downlink != null ? `${nav.connection.downlink} Mbps` : "Not reported",
        ],
        ["Data saver", nav.connection ? yes(!!nav.connection.saveData) : "Not reported"],
        ["Online", yes(nav.onLine)],
      ],
    },
    {
      title: "Browser & preferences",
      rows: [
        ["Engine / brands", brands || "Not reported"],
        ["Language", nav.language],
        ["All languages", nav.languages?.join(", ") || nav.language],
        ["Time zone", Intl.DateTimeFormat().resolvedOptions().timeZone],
        ["Cookies enabled", yes(nav.cookieEnabled)],
        ["Dark mode preferred", yes(mq("(prefers-color-scheme: dark)"))],
        ["Reduced motion preferred", yes(mq("(prefers-reduced-motion: reduce)"))],
        ["User agent", nav.userAgent],
      ],
    },
  ];
}

/* getSnapshot has to return a stable value or React re-renders forever, so the
   report is cached as a string and only rebuilt when something actually
   changes (resize, rotate, theme switch, going offline). */
let cache = "[]";
let dirty = true;

const getSnapshot = () => {
  if (dirty) {
    cache = JSON.stringify(compute());
    dirty = false;
  }
  return cache;
};
const getServerSnapshot = () => "[]";

const EVENTS = ["resize", "orientationchange", "online", "offline"];
const QUERIES = ["(prefers-color-scheme: dark)", "(pointer: fine)", "(dynamic-range: high)"];

const subscribe = (onChange: () => void) => {
  const bump = () => {
    dirty = true;
    onChange();
  };
  EVENTS.forEach((e) => window.addEventListener(e, bump));
  const lists = QUERIES.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", bump));
  return () => {
    EVENTS.forEach((e) => window.removeEventListener(e, bump));
    lists.forEach((l) => l.removeEventListener("change", bump));
  };
};

export default function DeviceInfo() {
  const json = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const sections: Section[] = JSON.parse(json);
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    const text = sections
      .map((s) => `${s.title}\n${s.rows.map(([k, v]) => `  ${k}: ${v}`).join("\n")}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [sections]);

  if (sections.length === 0) {
    // Server render and the hydration pass: reserve the space, no shift later.
    return (
      <div className="tool-panel p-6 text-[0.92rem] text-ink-faint" style={{ minHeight: 420 }}>
        Reading your device details…
      </div>
    );
  }

  const display = sections[0].rows;

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Screen resolution</dt>
          <dd style={{ fontSize: "1.4rem" }}>{display[0][1]}</dd>
        </div>
        <div className="stat-cell">
          <dt>Physical pixels</dt>
          <dd style={{ fontSize: "1.4rem" }}>{display[1][1]}</dd>
        </div>
        <div className="stat-cell">
          <dt>Pixel ratio</dt>
          <dd>{display[2][1]}</dd>
        </div>
        <div className="stat-cell">
          <dt>Viewport</dt>
          <dd style={{ fontSize: "1.2rem" }}>{display[3][1]}</dd>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="ctl" onClick={copy}>
          {copied ? "Copied ✓" : "Copy full report"}
        </button>
        <span className="text-[0.82rem] text-ink-faint">
          Values update live — resize the window or rotate your phone to watch them change.
        </span>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title}>
            <p className="eyebrow mb-2">{section.title}</p>
            <dl className="kv">
              {section.rows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <p className="mt-4 text-[0.82rem] text-ink-faint">
        Browsers deliberately round or withhold some of these values to limit
        fingerprinting, so &ldquo;Not reported&rdquo; means your browser declined to say —
        not that the hardware is missing.
      </p>
    </div>
  );
}
