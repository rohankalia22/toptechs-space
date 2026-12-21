// The homepage hero's star atlas: a guide's picks charted as a constellation.
//
// Each star is one product. Height is its TopTechs score, left to right is its
// price, and Greek letters rank the stars the way astronomers do (α is the best
// overall). Every guide is charted as a real IAU constellation whose name fits
// what it covers, such as Aquarius, the Water Bearer, for water purifiers.
//
// Everything here is pure geometry computed on the server; the client component
// (StarAtlas.tsx) only draws it and runs the arrival animation. No prices are
// printed anywhere: Amazon's Associates policies allow a site to show a price
// only when Amazon serves it, so price sets a star's position and nothing more.

import { AWARD_LABEL, scoreForRank, type ProductPick } from "@/lib/award";
import { COVER_SPECS } from "@/lib/cover-art";

export type Sky = { name: string; abbr: string; gloss: string };

const SKIES = {
  aquarius: { name: "Aquarius", abbr: "AQR", gloss: "the Water Bearer" },
  antlia: { name: "Antlia", abbr: "ANT", gloss: "the Air Pump" },
  ara: { name: "Ara", abbr: "ARA", gloss: "the Altar" },
  caelum: { name: "Caelum", abbr: "CAE", gloss: "the Chisel" },
  circinus: { name: "Circinus", abbr: "CIR", gloss: "the Drafting Compass" },
  crater: { name: "Crater", abbr: "CRT", gloss: "the Cup" },
  eridanus: { name: "Eridanus", abbr: "ERI", gloss: "the River" },
  fornax: { name: "Fornax", abbr: "FOR", gloss: "the Furnace" },
  hercules: { name: "Hercules", abbr: "HER", gloss: "the Hero" },
  horologium: { name: "Horologium", abbr: "HOR", gloss: "the Clock" },
  lepus: { name: "Lepus", abbr: "LEP", gloss: "the Hare" },
  lyra: { name: "Lyra", abbr: "LYR", gloss: "the Lyre" },
  mensa: { name: "Mensa", abbr: "MEN", gloss: "the Table" },
  norma: { name: "Norma", abbr: "NOR", gloss: "the Carpenter's Level" },
  octans: { name: "Octans", abbr: "OCT", gloss: "the Octant" },
  pictor: { name: "Pictor", abbr: "PIC", gloss: "the Painter's Easel" },
  pyxis: { name: "Pyxis", abbr: "PYX", gloss: "the Compass" },
  sculptor: { name: "Sculptor", abbr: "SCL", gloss: "the Sculptor" },
  telescopium: { name: "Telescopium", abbr: "TEL", gloss: "the Telescope" },
  vela: { name: "Vela", abbr: "VEL", gloss: "the Sails" },
} satisfies Record<string, Sky>;

/** Cover motif → constellation and the plural noun for the chart caption. */
const BY_MOTIF: Record<string, [keyof typeof SKIES, string]> = {
  waterPurifier: ["aquarius", "purifiers"],
  airPurifier: ["antlia", "purifiers"],
  keyboard: ["caelum", "keyboards"],
  chipLaptop: ["circinus", "laptops"],
  studyLaptop: ["circinus", "laptops"],
  gamingLaptop: ["circinus", "laptops"],
  airFryer: ["crater", "air fryers"],
  geyser: ["fornax", "geysers"],
  roomHeater: ["fornax", "heaters"],
  powerBank: ["hercules", "power banks"],
  smartwatch: ["horologium", "watches"],
  fitnessBand: ["horologium", "bands"],
  mouse: ["lepus", "mice"],
  earbuds: ["lyra", "earbuds"],
  headphones: ["lyra", "headphones"],
  speaker: ["lyra", "speakers"],
  tablet: ["mensa", "tablets"],
  thermostat: ["norma", "thermostats"],
  smartTv: ["pictor", "TVs"],
  projector: ["pictor", "projectors"],
  gamingMonitor: ["pictor", "monitors"],
  phone: ["pyxis", "phones"],
  foldable: ["pyxis", "foldables"],
  cctv: ["telescopium", "cameras"],
  doorbell: ["telescopium", "doorbells"],
  airCooler: ["vela", "coolers"],
};

/**
 * Guides with a photo cover and no motif art of their own borrow a motif for
 * COVER_SPECS, so they name their constellation here instead.
 */
const BY_SLUG: Record<string, [keyof typeof SKIES, string]> = {
  "best-washing-machine": ["eridanus", "washers"],
  "best-trimmer-for-men": ["sculptor", "trimmers"],
  "best-induction-cooktop": ["ara", "cooktops"],
  "best-mixer-grinder": ["crater", "mixers"],
  "best-inverter-for-home": ["hercules", "inverters"],
  "best-vacuum-cleaner-for-home": ["antlia", "vacuums"],
  "best-microwave-oven": ["fornax", "ovens"],
  "best-chimney-for-kitchen": ["antlia", "chimneys"],
  "best-hair-straightener": ["sculptor", "straighteners"],
  "best-printer-for-home": ["pictor", "printers"],
  "best-hair-dryer": ["antlia", "hair dryers"],
  "best-gaming-chair-under-5000": ["mensa", "chairs"],
  "best-dash-cam-for-car": ["telescopium", "dash cams"],
  "best-inverter-battery": ["hercules", "batteries"],
  "how-to-use-laptop-as-monitor": ["telescopium", "capture cards"],
  "how-to-connect-phone-to-tv": ["pyxis", "accessories"],
  "how-to-create-a-website": ["pictor", "websites"],
  "how-to-start-a-blog": ["caelum", "blogs"],
  "hostinger-plans-india": ["circinus", "hosting plans"],
  "best-website-builder": ["pictor", "builders"],
  "nordvpn-for-pc": ["circinus", "VPN apps"],
  "nordvpn-price-india": ["norma", "VPN plans"],
  "best-treadmill-for-home": ["hercules", "treadmills"],
  "best-dishwasher": ["aquarius", "dishwashers"],
  "best-laptop-for-video-editing": ["pictor", "laptops"],
  "best-sewing-machine": ["norma", "sewing machines"],
  "best-soundbar": ["lyra", "soundbars"],
  "best-electric-toothbrush": ["crater", "toothbrushes"],
  "best-antivirus-for-pc": ["circinus", "security suites"],
  "best-robot-vacuum-cleaner": ["antlia", "robot vacuums"],
  "best-exercise-cycle-for-home": ["hercules", "exercise bikes"],
  "best-massage-gun": ["lepus", "massage guns"],
  "best-tyre-inflator-for-car": ["antlia", "inflators"],
  "best-oil-heater-for-room": ["fornax", "oil heaters"],
  "best-immersion-rod": ["aquarius", "immersion rods"],
  "best-electric-kettle": ["crater", "kettles"],
  "best-refurbished-iphone": ["horologium", "iPhones"],
  "best-instant-camera": ["pictor", "instant cameras"],
  "best-earbuds-under-1000": ["lyra", "earbuds"],
  "best-laptop-bag": ["vela", "laptop bags"],
  "best-car-vacuum-cleaner": ["antlia", "car vacuums"],
  "best-ergonomic-office-chair": ["sculptor", "office chairs"],
  "best-weighing-machine": ["norma", "weighing scales"],
  "best-steam-iron": ["fornax", "steam irons"],
  "best-lenovo-laptop": ["pictor", "Lenovo laptops"],
  "best-helmet-for-bike": ["ara", "helmets"],
  "best-gas-stove": ["fornax", "gas stoves"],
  "best-wifi-router-for-home": ["telescopium", "routers"],
  "best-home-theatre-system": ["lyra", "home theatres"],
};

function chartFor(slug: string): [keyof typeof SKIES, string] {
  return BY_SLUG[slug] ?? BY_MOTIF[COVER_SPECS[slug]?.motif ?? ""] ?? ["octans", "picks"];
}

export const GREEK = ["α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ", "ν", "ξ", "ο", "π"];

export type AtlasPick = {
  name: string;
  award: string;
  score: number;
  url?: string;
  image?: string;
  blurb?: string;
};

export type AtlasStar = {
  /** index into picks */
  i: number;
  /** rank: 0 is the best overall (α) */
  k: number;
  x: number;
  y: number;
  r: number;
  /** Greek letter label offset and anchor, nudged away from a close neighbour */
  lx: number;
  ly: number;
  anchor: "start" | "end";
  /** arrival delay in seconds */
  delay: number;
};

export type AtlasData = {
  sky: Sky;
  caption: string;
  epoch: string;
  byPrice: boolean;
  picks: AtlasPick[];
  stars: AtlasStar[];
  /** index into stars of the best overall */
  win: number;
  segs: { x1: number; y1: number; x2: number; y2: number; delay: number }[];
  callout: { x: number; y: number; anchor: "start" | "end"; leader: string };
  /** seed for the background dust (see dustFor) */
  seed: number;
};

// viewBox 400 x 250. The plot box, then a gentle star-atlas projection: score
// lines bow like latitude and price lines narrow toward the top. Stars use the
// same projection, so their positions stay true to the grid.
const X0 = 50, X1 = 374, Y0 = 80, Y1 = 204;
const CX = (X0 + X1) / 2, PW = X1 - X0, PH = Y1 - Y0, BEND = 10, CONV = 0.1;
const S_LO = 8, S_HI = 9.5;

const r1 = (n: number) => Math.round(n * 10) / 10;
const proj = (u: number, v: number): [number, number] => [
  r1(CX + (u - 0.5) * PW * (1 - CONV * v)),
  r1(Y1 - v * PH - BEND * (1 - (2 * u - 1) ** 2)),
];
const priceOf = (s?: string) => {
  const n = parseInt(String(s ?? "").replace(/[^\d]/g, ""), 10);
  return n > 0 ? n : 0;
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function hash(str: string) {
  return str.split("").reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
}

/** The sky grid is the same for every guide, so the client builds it once. */
export const GRID = (() => {
  const scores = [8, 8.5, 9, 9.5];
  const parallels = scores
    .map((sc) => {
      const v = (sc - S_LO) / (S_HI - S_LO);
      let d = "";
      for (let t = 0; t <= 12; t++) {
        const [x, y] = proj(t / 12, v);
        d += `${t ? " L" : "M"}${x} ${y}`;
      }
      return d;
    })
    .join(" ");
  const meridians = [0, 0.25, 0.5, 0.75, 1]
    .map((u) => {
      const [ax, ay] = proj(u, 0), [bx, by] = proj(u, 1);
      return `M${ax} ${ay} L${bx} ${by}`;
    })
    .join(" ");
  const ticks = scores.map((sc) => {
    const [x, y] = proj(0, (sc - S_LO) / (S_HI - S_LO));
    return { label: sc.toFixed(1), x: r1(x - 7), y: r1(y + 3) };
  });
  return { parallels, meridians, ticks, axis: { left: X0, right: X1, y: 223 } };
})();

/**
 * Faint dust inside an ellipse, thinning toward the edge, so the sky has no
 * hard border against the page. Deterministic, so server and client agree.
 */
export function dustFor(seed: number) {
  const R = rng(seed);
  const dust: { x: number; y: number; r: number; o: number }[] = [];
  while (dust.length < 44) {
    const x = R() * 400, y = R() * 250;
    const e = ((x - 200) / 200) ** 2 + ((y - 125) / 125) ** 2;
    if (e > 1) continue;
    dust.push({
      x: r1(x),
      y: r1(y),
      r: Math.round((0.35 + R() * 0.6) * 100) / 100,
      o: Math.round((0.1 + R() * 0.4) * (1 - e * 0.8) * 100) / 100,
    });
  }
  return dust;
}

/** A guide's constellation, used to keep one family per round in the hero. */
export function skyOf(slug: string): Sky {
  return SKIES[chartFor(slug)[0]];
}

/**
 * Chart data for a guide, or null when the guide has fewer than three picks
 * (the hero then shows the post's cover instead).
 */
export function buildAtlas(slug: string, products: ProductPick[], updatedAt: Date): AtlasData | null {
  if (products.length < 3) return null;
  const [skyKey, noun] = chartFor(slug);
  const sky = SKIES[skyKey];

  const picks: AtlasPick[] = products.map((p, i) => ({
    name: p.name,
    award: p.awardLabel || (p.award ? AWARD_LABEL[p.award] : "Our pick"),
    score: typeof p.score === "number" ? p.score : scoreForRank(i, products.length),
    url: p.url,
    image: p.image,
    blurb: p.blurb,
  }));

  // Best overall first, then by score; ties keep the guide's own order.
  const order = picks
    .map((_, i) => i)
    .sort((a, b) =>
      Number(products[b].award === "overall") - Number(products[a].award === "overall") ||
      picks[b].score - picks[a].score ||
      a - b,
    );

  // Price sets left to right on a log scale. If any pick has no price the
  // chart falls back to the guide's own order and says so in the caption.
  const prices = products.map((p) => priceOf(p.price));
  const byPrice = prices.every((n) => n > 0);
  const lp = prices.map((n) => Math.log(n || 1));
  const lo = Math.min(...lp), hi = Math.max(...lp);
  const uOf = (i: number) =>
    byPrice
      ? hi === lo ? 0.5 : 0.06 + (0.88 * (lp[i] - lo)) / (hi - lo)
      : 0.06 + (0.88 * i) / Math.max(1, picks.length - 1);

  const base = picks.map((p, i) => {
    const u = uOf(i);
    const v = Math.max(0, Math.min(1, (p.score - S_LO) / (S_HI - S_LO)));
    const [x, y] = proj(u, v);
    return { i, u, x, y, k: order.indexOf(i), r: r1(2 + (Math.max(S_LO, p.score) - S_LO) * 2.4) };
  });
  const byU = [...base].sort((a, b) => a.u - b.u);

  const stars: AtlasStar[] = base.map((q) => {
    const near = base
      .filter((o) => o !== q)
      .map((o) => ({ o, d: Math.hypot(o.x - q.x, o.y - q.y) }))
      .sort((a, b) => a.d - b.d)[0];
    let lx = q.r + 3, ly = -q.r - 1;
    let anchor: "start" | "end" = "start";
    if (near && near.d < 24) {
      if (near.o.x >= q.x) { lx = -(q.r + 3); anchor = "end"; }
      if (near.o.y <= q.y) ly = q.r + 9;
    }
    return {
      ...q,
      lx: r1(q.x + lx),
      ly: r1(q.y + ly),
      anchor,
      delay: q.k === 0 ? 0.55 : r1(0.25 + byU.indexOf(q) * 0.12),
    };
  });
  const win = stars.findIndex((s) => s.k === 0);
  const w = stars[win];

  // Lines join the stars in price order and stop short of each one, the way a
  // printed chart draws its figures.
  const segs: AtlasData["segs"] = [];
  for (let k = 1; k < byU.length; k++) {
    const a = byU[k - 1], b = byU[k];
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const ga = a.r + 4, gb = b.r + 4;
    if (L <= ga + gb) continue;
    segs.push({
      x1: r1(a.x + ux * ga), y1: r1(a.y + uy * ga),
      x2: r1(b.x - ux * gb), y2: r1(b.y - uy * gb),
      delay: r1(0.8 + k * 0.17),
    });
  }

  // The winner's label tries four corners and keeps the one clear of the
  // other stars and lines, inside the chart.
  const obstacles: [number, number, number, number][] = stars
    .filter((s) => s !== w)
    .map((s) => [s.x, s.y, s.r + 6, 50]);
  for (let k = 1; k < byU.length; k++)
    for (let t = 0.1; t < 1; t += 0.1)
      obstacles.push([
        byU[k - 1].x + (byU[k].x - byU[k - 1].x) * t,
        byU[k - 1].y + (byU[k].y - byU[k - 1].y) * t,
        2,
        4,
      ]);
  const boxW = Math.max(picks[w.i].name.length * 7.4, 118);
  const best = ([[1, 1], [-1, 1], [1, -1], [-1, -1]] as const)
    .map(([dx, vy], pref) => {
      const lx = w.x + dx * 22, ly = w.y + vy * 22, y = vy > 0 ? ly + 6 : ly - 27;
      const L = dx > 0 ? lx : lx - boxW, R = L + boxW, T = y - 8, B = y + 28;
      let pen = pref * 0.5 + (L < 12 || R > 388 || T < 56 || B > 214 ? 1000 : 0);
      for (const [ox, oy, orad, wt] of obstacles)
        if (ox + orad > L && ox - orad < R && oy + orad > T && oy - orad < B) pen += wt;
      return { dx, vy, lx, ly, y, pen };
    })
    .sort((a, b) => a.pen - b.pen)[0];
  const callout = {
    x: r1(best.lx),
    y: r1(best.y),
    anchor: (best.dx > 0 ? "start" : "end") as "start" | "end",
    leader: `M${r1(w.x + best.dx * 7)} ${r1(w.y + best.vy * 7)} L${r1(best.lx - best.dx * 3)} ${r1(best.ly - best.vy * 2)}`,
  };

  const m = updatedAt.getUTCMonth() + 1;
  return {
    sky,
    caption: `${picks.length} ${noun}, ${byPrice ? "score and price" : "by score"}`.toUpperCase(),
    epoch: `${updatedAt.getUTCFullYear()}.${String(m).padStart(2, "0")}`,
    byPrice,
    picks,
    stars,
    win,
    segs,
    callout,
    seed: hash(slug),
  };
}
