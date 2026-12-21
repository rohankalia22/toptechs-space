"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

export type LabTest = {
  href: string;
  /** Chip text, e.g. "Dead pixels". */
  label: string;
  /** Callout heading, e.g. "Dead pixel test". */
  title: string;
  /** What the test tells you, in plain words. */
  line: string;
  /** Icon paths from the tools registry (24x24 stroked viewBox). */
  paths: string[];
};

type Spot = { id: string; x: number; y: number; slug: string };

/** Drawing size; spot coordinates below are in this space. */
const VW = 600;
const VH = 380;
const CYCLE_MS = 2800;

// One glowing point per test, so a point, its chip and its card always match
// one to one. The laptop screen carries three: dead pixels, refresh rate and
// resolution. The order is the self-guided tour's route.
const SPOTS: Spot[] = [
  { id: "keys", x: 230, y: 232, slug: "keyboard-tester" },
  { id: "pixel", x: 165, y: 92, slug: "dead-pixel-test" },
  { id: "hz", x: 230, y: 152, slug: "refresh-rate-test" },
  { id: "res", x: 300, y: 92, slug: "screen-resolution" },
  { id: "cam", x: 230, y: 31, slug: "webcam-test" },
  { id: "spk", x: 96, y: 232, slug: "speaker-test" },
  { id: "touch", x: 512, y: 236, slug: "touch-screen-test" },
  { id: "mic", x: 512, y: 337, slug: "mic-test" },
  { id: "mouse", x: 435, y: 328, slug: "mouse-test" },
  { id: "pad", x: 49, y: 328, slug: "gamepad-tester" },
];

const GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Screen", slugs: ["dead-pixel-test", "refresh-rate-test", "screen-resolution"] },
  { title: "Typing and touch", slugs: ["keyboard-tester", "mouse-test", "touch-screen-test"] },
  { title: "Sound and camera", slugs: ["mic-test", "speaker-test", "webcam-test"] },
  { title: "Gaming", slugs: ["gamepad-tester"] },
];

const spotOf = (slug: string) => SPOTS.findIndex((s) => s.slug === slug);

// Static geometry, worked out once: three rows of keys, the speaker grilles
// either side of the keyboard, and dots along the finger trail on the phone.
const KEYS = [
  [112, 348, 216],
  [110, 350, 228],
  [108, 352, 240],
].flatMap(([x0, x1, y], r) => {
  const n = 12;
  const w = (x1 - x0) / n;
  return Array.from({ length: n }, (_, i) => ({
    x: +(x0 + i * w + 1.2).toFixed(1),
    y,
    w: +(w - 2.4).toFixed(1),
    d: `${(((i * 5 + r * 7) % 12) * 0.12).toFixed(2)}s`,
  }));
});
const GRILLE = [92, 99, 361, 368].flatMap((x) =>
  [218, 225, 232, 239, 246].map((y) => ({ x, y, d: `${(((x + y) % 7) * 0.07).toFixed(2)}s` }))
);
const TRAIL = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  const u = 1 - t;
  const bez = (a: number, b: number, c: number, d: number) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  return { x: +bez(490, 498, 530, 536).toFixed(1), y: +bez(300, 248, 272, 194).toFixed(1), d: `${(i * 0.12).toFixed(2)}s` };
});
const TEST_COLOURS = ["white", "black", "red", "green", "blue"];
// The refresh-rate reaction: a square racing across the screen, with two
// fading copies behind it, as in a motion-blur test.
const UFO = [
  { o: "1", d: "0s" },
  { o: ".45", d: "-.06s" },
  { o: ".2", d: "-.12s" },
];

const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True when the visitor has asked for less movement. */
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

function Icon({ paths }: { paths: string[] }) {
  return (
    <svg className="lab-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const delay = (d: string) => ({ "--d": d }) as CSSProperties;

/**
 * The interactive half of the homepage Device Lab band: a line drawing of a
 * laptop, phone, mouse and controller, plus the list of tests.
 *
 * Every test has exactly one glowing point and one chip. Pointing at either
 * makes that part react and fills the card under the drawing; when nobody is
 * pointing, it tours the tests on its own. The tour and every animation pause
 * while the band is off-screen or the tab is hidden, and stop entirely for
 * reduced motion. All motion is opacity and transform, and the card has a
 * fixed height outside the drawing, so it never shifts the page (CLS) and
 * never covers a point.
 *
 * The drawing is decorative for assistive tech (aria-hidden, points not in the
 * tab order); the chip list carries the real, crawlable links.
 */
export default function DeviceLabExplorer({
  tests,
  head,
  allHref,
  allLabel,
}: {
  tests: Record<string, LabTest>;
  head: ReactNode;
  allHref: string;
  allLabel: string;
}) {
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  // hold: a pointer or focus is on a test right now. taken: the visitor has
  // reached for the card, so the tour stops for good and the card stays put.
  const hold = useRef(false);
  const taken = useRef(false);

  // Only animate while the band is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The self-guided tour.
  useEffect(() => {
    if (reduced || !live) return;
    const id = window.setInterval(() => {
      if (document.hidden || hold.current || taken.current) return;
      setActive((i) => (i + 1) % SPOTS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [reduced, live]);

  const point = (i: number) => {
    hold.current = true;
    setActive(i);
  };
  const release = () => {
    hold.current = false;
  };

  const spot = SPOTS[active];
  const test = tests[spot.slug];
  const pad = tests["gamepad-tester"]?.paths ?? [];

  return (
    <div ref={rootRef} className={`lab-grid${live ? "" : " is-idle"}`}>
      <div className="lab-head">{head}</div>

      <div className="lab-visual">
        <div className="lab-stage">
          <svg className="lab-scene" viewBox={`0 0 ${VW} ${VH}`} data-hot={spot.id} aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="lab-scan" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" className="lab-scan-stop" stopOpacity="0" />
                <stop offset=".5" className="lab-scan-stop" stopOpacity=".045" />
                <stop offset="1" className="lab-scan-stop" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line className="lab-desk" x1="4" y1="346" x2="596" y2="346" />

            {/* laptop: lid, screen and its three test reactions, webcam, deck, keys, trackpad, grilles */}
            <rect className="lab-line lab-body" x="90" y="24" width="280" height="184" rx="10" />
            <rect className="lab-disp" x="102" y="38" width="256" height="158" rx="3" />
            {TEST_COLOURS.map((c, k) => (
              <rect key={c} className={`lab-test lab-test-${c}`} x="102" y="38" width="256" height="158" rx="3" style={delay(`${k * 0.5}s`)} />
            ))}
            {UFO.map((u) => (
              <rect key={u.o} className="lab-ufo" x="118" y="114" width="16" height="16" rx="3" style={{ "--o": u.o, "--d": u.d } as CSSProperties} />
            ))}
            <g className="lab-res">
              <path d="M112 62 V48 H126 M334 48 H348 V62 M348 172 V186 H334 M126 186 H112 V172" />
              <text x="230" y="127" textAnchor="middle">
                2560 × 1600
              </text>
            </g>
            <circle className="lab-dim" cx="230" cy="31" r="2.6" />
            <circle className="lab-cam-on" cx="230" cy="31" r="2.6" />
            <path className="lab-line lab-body" d="M90 208 H370 L410 276 H50 Z" />
            {KEYS.map((k) => (
              <rect key={`k${k.x}-${k.y}`} className="lab-key" x={k.x} y={k.y} width={k.w} height="9" rx="1.6" />
            ))}
            <rect className="lab-key" x="176" y="252" width="108" height="7" rx="1.6" />
            {KEYS.map((k) => (
              <rect key={`kl${k.x}-${k.y}`} className="lab-lit lab-key-lit" x={k.x} y={k.y} width={k.w} height="9" rx="1.6" style={delay(k.d)} />
            ))}
            <rect className="lab-lit lab-key-lit" x="176" y="252" width="108" height="7" rx="1.6" style={delay(".6s")} />
            <rect className="lab-line" x="202" y="262" width="56" height="11" rx="2" />
            {GRILLE.map((g) => (
              <circle key={`g${g.x}-${g.y}`} className="lab-dim" cx={g.x} cy={g.y} r="1.4" />
            ))}
            {GRILLE.map((g) => (
              <circle key={`gl${g.x}-${g.y}`} className="lab-lit lab-grille-lit" cx={g.x} cy={g.y} r="1.4" style={delay(g.d)} />
            ))}

            {/* phone: body, screen, earpiece, mic hole, finger trail, sound waves */}
            <rect className="lab-line lab-body" x="470" y="150" width="84" height="196" rx="14" />
            <rect className="lab-disp" x="478" y="166" width="68" height="162" rx="4" />
            <path className="lab-line" d="M500 158 H524" />
            <circle className="lab-dim" cx="512" cy="337" r="1.6" />
            {TRAIL.map((p) => (
              <circle key={`t${p.x}`} className="lab-trail" cx={p.x} cy={p.y} r="3" style={delay(p.d)} />
            ))}
            <g className="lab-wave">
              <path d="M500 322 q12 -7 24 0" />
              <path d="M494 314 q18 -11 36 0" style={delay(".3s")} />
            </g>

            {/* mouse */}
            <rect className="lab-line lab-body" x="418" y="292" width="34" height="52" rx="17" />
            <path className="lab-click" d="M435 293 V312 H419 V309 A16 16 0 0 1 435 293 Z" />
            <path className="lab-line" d="M435 292 V312 M419 312 H451" />
            <rect className="lab-dim" x="433" y="297" width="4" height="9" rx="2" />

            {/* controller, drawn from the site's own gamepad icon */}
            {pad.length > 0 && (
              <g transform="translate(8 278) scale(3.4)">
                <path className="lab-line lab-body" vectorEffect="non-scaling-stroke" d={pad[0]} />
                <path className="lab-line" vectorEffect="non-scaling-stroke" d="M8 12.5v2.2M6.9 13.6h2.2" />
                <circle className="lab-dim" cx="15.4" cy="13" r=".75" />
                <circle className="lab-dim" cx="17.2" cy="14.4" r=".75" />
                <circle className="lab-pad-on" cx="15.4" cy="13" r=".75" />
                <circle className="lab-pad-on" cx="17.2" cy="14.4" r=".75" style={delay(".35s")} />
              </g>
            )}

            <rect className="lab-scanbar" x="-90" y="10" width="70" height="336" fill="url(#lab-scan)" />

            {SPOTS.map((s, i) => {
              const t = tests[s.slug];
              if (!t) return null;
              return (
                <a
                  key={s.id}
                  href={t.href}
                  tabIndex={-1}
                  className={`lab-spot${i === active ? " on" : ""}`}
                  onMouseEnter={() => point(i)}
                  onMouseLeave={release}
                >
                  <circle className="lab-hit" cx={s.x} cy={s.y} r="18" />
                  <circle className="lab-ring" cx={s.x} cy={s.y} r="7" style={delay(`${(-i * 0.3).toFixed(1)}s`)} />
                  <circle className="lab-dot" cx={s.x} cy={s.y} r="4.5" />
                </a>
              );
            })}
          </svg>

        </div>
        {test && (
          <div
            className="lab-call"
            aria-hidden="true"
            onMouseEnter={() => {
              hold.current = true;
            }}
            onMouseLeave={release}
            onPointerDown={() => {
              taken.current = true;
            }}
          >
            {/* keyed, so each new test fades in */}
            <div key={spot.id} className="lab-call-in">
              <b>{test.title}</b>
              <span>{test.line}</span>
              <Link href={test.href} tabIndex={-1}>
                Run the free test →
              </Link>
            </div>
          </div>
        )}
        <p className="lab-hint">
          <span className="lab-hint-hover">Point at a glowing dot to see what its test checks. Click the dot to start.</span>
          <span className="lab-hint-touch">Tap a glowing dot to open its test.</span>
        </p>
      </div>

      <div className="lab-list">
        {GROUPS.map((g) => (
          <div className="lab-group" key={g.title}>
            <span className="lab-group-t">{g.title}</span>
            <ul className="lab-chips">
              {g.slugs.map((slug) => {
                const t = tests[slug];
                if (!t) return null;
                const i = spotOf(slug);
                return (
                  <li key={slug}>
                    <Link
                      href={t.href}
                      className={`lab-chip${i === active ? " on" : ""}`}
                      onMouseEnter={() => point(i)}
                      onMouseLeave={release}
                      onFocus={() => point(i)}
                      onBlur={release}
                    >
                      <Icon paths={t.paths} />
                      {t.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <Link href={allHref} className="lab-all">
          {allLabel} →
        </Link>
      </div>
    </div>
  );
}
