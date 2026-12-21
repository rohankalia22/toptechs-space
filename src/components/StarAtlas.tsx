"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { GREEK, GRID, dustFor, type AtlasData } from "@/lib/star-atlas";
import { ctaLabel } from "@/lib/store";

type Eyepiece = { k: number; flip: boolean; x: number; top: number };

/**
 * The hero's star atlas (geometry from src/lib/star-atlas.ts).
 *
 * Arrival, once per story and settled in about three seconds: a meteor lands
 * on the best overall pick, which flares; the other stars and the lines plot
 * in; a reticle sweeps the picks from faintest to brightest and locks on, and
 * the winner's name types out. Hover, focus or tap a star for an eyepiece with
 * the product photo, which loads only then.
 *
 * Only transform, opacity and stroke-dashoffset animate, inside a box whose
 * size the hero reserves, so none of it can shift layout. Ambient twinkle is
 * marked `.amb` and stops with the hero's pause button.
 */
export default function StarAtlas({ data, href }: { data: AtlasData; href: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reticle = useRef<SVGGElement>(null);
  const meteor = useRef<SVGGElement>(null);
  const typed = useRef<SVGTextElement>(null);
  const starRefs = useRef<(SVGGElement | null)[]>([]);
  const cur = useRef<[number, number]>([0, 0]);
  const lockedRef = useRef(false);
  const [locked, setLocked] = useState(false);
  const [eye, setEye] = useState<Eyepiece | null>(null);

  const win = data.stars[data.win];
  const winPick = data.picks[win.i];
  const at = ([x, y]: [number, number]) => `translate(${x}px, ${y}px)`;

  const moveReticle = (to: [number, number], ms: number) => {
    const r = reticle.current;
    if (!r) return;
    r.getAnimations().forEach((a) => a.cancel());
    r.style.opacity = "1";
    r.animate([{ transform: at(cur.current) }, { transform: at(to) }], {
      duration: ms,
      easing: "cubic-bezier(.65,0,.35,1)",
    });
    r.style.transform = at(to);
    cur.current = to;
  };

  useEffect(() => {
    const r = reticle.current, m = meteor.current, t = typed.current;
    if (!r || !m || !t) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const name = winPick.name;
    const timers: number[] = [];
    let alive = true;

    const lock = () => {
      if (!alive || lockedRef.current) return;
      lockedRef.current = true;
      setLocked(true);
      if (reduced) { t.textContent = name; return; }
      let n = 0;
      const type = () => {
        if (!alive) return;
        t.textContent = name.slice(0, ++n);
        if (n < name.length) timers.push(window.setTimeout(type, 24));
      };
      type();
    };

    const wpt: [number, number] = [win.x, win.y];
    if (reduced) {
      cur.current = wpt;
      r.style.transform = at(wpt);
      r.style.opacity = "1";
      lock();
      return () => { alive = false; };
    }

    // 1. the meteor lands on the winner (the flare itself is CSS, from 0.55s)
    const sx = win.x + 190, sy = win.y - 130;
    const ang = (Math.atan2(win.y - sy, win.x - sx) * 180) / Math.PI;
    const flight = m.animate(
      [
        { transform: `translate(${sx}px, ${sy}px) rotate(${ang}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: `translate(${win.x}px, ${win.y}px) rotate(${ang}deg)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${win.x}px, ${win.y}px) rotate(${ang}deg)`, opacity: 0 },
      ],
      { duration: 620, easing: "cubic-bezier(.55,0,.85,.4)", fill: "forwards" },
    );

    // 2. the reticle sweeps from the faintest pick to the winner, then locks
    const pts = [...data.stars].sort((a, b) => b.k - a.k).map((s) => [s.x, s.y] as [number, number]);
    const frames: Keyframe[] = pts.map((p, k) => ({
      transform: at(p),
      opacity: k === 0 ? 0 : 1,
      easing: "cubic-bezier(.65,0,.35,1)",
    }));
    r.style.opacity = "1";
    const hunt = r.animate(frames, { duration: 230 * pts.length + 180, delay: 1600, fill: "backwards" });
    cur.current = wpt;
    r.style.transform = at(wpt);
    hunt.finished.then(lock, () => {});

    return () => {
      alive = false;
      flight.cancel();
      hunt.cancel();
      timers.forEach((id) => window.clearTimeout(id));
    };
    // The component is keyed per story, so this runs once per arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishArrival = () => {
    if (lockedRef.current) return;
    reticle.current?.getAnimations().forEach((a) => a.cancel());
    lockedRef.current = true;
    setLocked(true);
    if (typed.current) typed.current.textContent = winPick.name;
  };

  const open = (n: number) => {
    const g = starRefs.current[n], box = root.current;
    if (!g || !box) return;
    finishArrival();
    const s = data.stars[n];
    moveReticle([s.x, s.y], 260);
    const rr = box.getBoundingClientRect();
    const c = g.querySelector(".atl-core")!.getBoundingClientRect();
    const sx = c.left + c.width / 2 - rr.left, sy = c.top + c.height / 2 - rr.top;
    const flip = sx > rr.width / 2;
    setEye({
      k: n,
      flip,
      x: flip ? rr.width - sx + 16 : sx + 16,
      top: Math.max(4, Math.min(rr.height - 104, sy - 50)),
    });
  };
  const close = () => {
    setEye(null);
    if (lockedRef.current) moveReticle([win.x, win.y], 320);
  };

  // depth: dust, grid and sky drift at different rates with the pointer
  const raf = useRef(0);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch" || raf.current) return;
    const box = root.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rr = box.getBoundingClientRect();
    const px = ((e.clientX - rr.left) / rr.width - 0.5) * 2, py = ((e.clientY - rr.top) / rr.height - 0.5) * 2;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      box.style.setProperty("--px", px.toFixed(3));
      box.style.setProperty("--py", py.toFixed(3));
    });
  };
  const onLeave = () => {
    root.current?.style.setProperty("--px", "0");
    root.current?.style.setProperty("--py", "0");
  };

  const eyePick = eye ? data.picks[data.stars[eye.k].i] : null;
  const dust = dustFor(data.seed);
  const { sky } = data;

  return (
    <div
      ref={root}
      className={`atl${locked ? " is-locked" : ""}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={() => eye && close()}
    >
      <svg
        className="atl-svg"
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`${sky.name}, ${sky.gloss}: ${data.picks.length} picks charted by TopTechs score${data.byPrice ? " and price" : ""}`}
      >
        <defs>
          <radialGradient id="atl-glow">
            <stop offset="0" stopColor="#f5f2ea" stopOpacity=".45" />
            <stop offset=".35" stopColor="#f5f2ea" stopOpacity=".1" />
            <stop offset="1" stopColor="#f5f2ea" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="atl-neb">
            <stop offset="0" stopColor="#ff6a3c" stopOpacity=".4" />
            <stop offset=".45" stopColor="#ff6a3c" stopOpacity=".12" />
            <stop offset="1" stopColor="#ff6a3c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="atl-met" gradientUnits="userSpaceOnUse" x1="-54" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#ff6a3c" stopOpacity="0" />
            <stop offset=".7" stopColor="#ff8557" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          {/* grid lines fade out at their ends, so the chart has no edge */}
          <linearGradient id="atl-fx" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="384" y2="0">
            <stop offset="0" stopColor="#f5f2ea" stopOpacity="0" />
            <stop offset=".15" stopColor="#f5f2ea" stopOpacity=".11" />
            <stop offset=".85" stopColor="#f5f2ea" stopOpacity=".11" />
            <stop offset="1" stopColor="#f5f2ea" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="atl-fy" gradientUnits="userSpaceOnUse" x1="0" y1="62" x2="0" y2="210">
            <stop offset="0" stopColor="#f5f2ea" stopOpacity="0" />
            <stop offset=".25" stopColor="#f5f2ea" stopOpacity=".09" />
            <stop offset=".8" stopColor="#f5f2ea" stopOpacity=".09" />
            <stop offset="1" stopColor="#f5f2ea" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="atl-dust">
          {dust.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} />
          ))}
        </g>

        <g className="atl-grid" aria-hidden="true">
          <path d={GRID.parallels} stroke="url(#atl-fx)" />
          <path d={GRID.meridians} stroke="url(#atl-fy)" strokeDasharray="1 3" />
          {GRID.ticks.map((t) => (
            <text key={t.label} className="atl-ax" x={t.x} y={t.y} textAnchor="end">
              {t.label}
            </text>
          ))}
          {data.byPrice && (
            <>
              <text className="atl-ax" x={GRID.axis.left} y={GRID.axis.y}>← more affordable</text>
              <text className="atl-ax" x={GRID.axis.right} y={GRID.axis.y} textAnchor="end">pricier →</text>
            </>
          )}
        </g>

        <g aria-hidden="true">
          <text className="atl-name" x="22" y="34">{sky.name}</text>
          <text className="atl-cap" x="22" y="46">{sky.gloss.toUpperCase()}</text>
          <text className="atl-cap" x="378" y="31" textAnchor="end">{data.caption}</text>
          <text className="atl-cap" x="378" y="234" textAnchor="end">EPOCH {data.epoch}</text>
        </g>

        <g className="atl-sky">
          <g className="atl-win" transform={`translate(${win.x} ${win.y})`} aria-hidden="true">
            <circle className="atl-neb amb" r="38" />
            <g className="atl-spk">
              <g className="atl-spk-in amb">
                <path d="M0 -24L1.2 0L0 24L-1.2 0Z" />
                <path d="M0 -24L1.2 0L0 24L-1.2 0Z" transform="rotate(60)" />
                <path d="M0 -24L1.2 0L0 24L-1.2 0Z" transform="rotate(120)" />
                <path className="atl-sh" d="M-13 0L0 -0.8L13 0L0 0.8Z" />
              </g>
            </g>
            <circle className="atl-flash" r="4" />
          </g>

          <g aria-hidden="true">
            {data.segs.map((s, i) => (
              <line key={i} className="atl-seg" pathLength={1} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} style={{ animationDelay: `${s.delay}s` }} />
            ))}
          </g>

          {data.stars.map((s, n) => {
            const p = data.picks[s.i];
            return (
              <g
                key={s.i}
                ref={(el) => { starRefs.current[n] = el; }}
                className={`atl-st${s.k === 0 ? " is-win" : ""}`}
                style={{ "--d": `${s.delay}s`, "--t": `${-s.i * 0.9}s` } as CSSProperties}
                tabIndex={0}
                role="button"
                aria-label={`${GREEK[s.k] ?? ""} ${sky.abbr}: ${p.name}, ${p.award}, score ${p.score.toFixed(1)}`}
                onPointerEnter={(e) => e.pointerType !== "touch" && open(n)}
                onPointerLeave={(e) => e.pointerType !== "touch" && close()}
                onFocus={() => open(n)}
                onBlur={close}
                onClick={(e) => { e.stopPropagation(); open(n); }}
                onKeyDown={(e) => { if (e.key === "Escape") { close(); (e.currentTarget as SVGGElement).blur(); } }}
              >
                {s.k > 0 && <circle className="atl-glow amb" cx={s.x} cy={s.y} r={s.r * 4.4} />}
                <circle className="atl-core" cx={s.x} cy={s.y} r={s.r} />
                {s.k > 0 && (
                  <text className="atl-bay" x={s.lx} y={s.ly} textAnchor={s.anchor}>{GREEK[s.k] ?? ""}</text>
                )}
                <circle className="atl-hit" cx={s.x} cy={s.y} r="13" />
              </g>
            );
          })}

          <g className="atl-callout" aria-hidden="true">
            <path className="atl-leader" d={data.callout.leader} />
            <text className="atl-c1" x={data.callout.x} y={data.callout.y} textAnchor={data.callout.anchor}>
              {GREEK[0]} {sky.abbr} · BEST OVERALL
            </text>
            <text ref={typed} className="atl-c2" x={data.callout.x} y={data.callout.y + 14} textAnchor={data.callout.anchor} />
            <text className="atl-c3" x={data.callout.x} y={data.callout.y + 25} textAnchor={data.callout.anchor}>
              SCORE {winPick.score.toFixed(1)} / 10
            </text>
          </g>

          <g ref={reticle} className="atl-ret" style={{ opacity: 0 }} aria-hidden="true">
            <circle className="atl-rring amb" r="15.5" />
            <circle className="atl-rc" r="10.5" />
            <path className="atl-rt" d="M0 -18V-13M0 13V18M-18 0H-13M13 0H18" />
            <circle className="atl-rlock" r="10.5" />
          </g>

          <g ref={meteor} className="atl-met" aria-hidden="true">
            <line x1="-54" y1="0" x2="0" y2="0" stroke="url(#atl-met)" strokeWidth="1.5" strokeLinecap="round" />
            <circle r="1.6" fill="#fff" />
          </g>
        </g>
      </svg>

      <div className="atl-strip">
        <span className="atl-bb" aria-hidden="true">{GREEK[0]}</span>
        <div className="atl-who">
          <span className="atl-eyebrow">Best overall · {winPick.score.toFixed(1)}</span>
          <strong>{winPick.name}</strong>
        </div>
        {winPick.url && (
          <a className="atl-cta" href={winPick.url} target="_blank" rel="sponsored nofollow noopener">
            {ctaLabel(winPick.url)} →
          </a>
        )}
        <Link className="atl-all" href={href}>
          All {data.picks.length} picks
        </Link>
      </div>

      {eye && eyePick && (
        <div
          className={`atl-eye${eye.flip ? " is-flip" : ""}`}
          style={{ top: eye.top, ...(eye.flip ? { right: eye.x } : { left: eye.x }) }}
          aria-hidden="true"
        >
          <div className="atl-lens">
            {eyePick.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={eyePick.image} alt="" width={96} height={96} decoding="async" />
            )}
            <span className="atl-vig" />
          </div>
          <div className="atl-info">
            <span className="atl-k">
              {GREEK[data.stars[eye.k].k]} {sky.abbr} · {eyePick.award.toUpperCase()}
            </span>
            <strong>{eyePick.name}</strong>
            <span className="atl-sc">Score {eyePick.score.toFixed(1)}</span>
            {eyePick.blurb && <p>{eyePick.blurb}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
