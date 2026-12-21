// Code-drawn post covers: SVG → sharp → JPEG. No AI, no quota, no cost.
//
//   node scripts/vector-cover.mjs <slug>            # render to _covers-preview/
//   node scripts/vector-cover.mjs <slug> publish    # upload + set as cover
//
// Why this exists alongside post-cover.ts: generative models cost neurons, drift
// between runs, invent trademarks, and (at the cheap tiers) look rendered. A
// drawing is free, identical every run, and cannot hallucinate a logo. It reads
// as designed rather than photographed, which for a roundup card is fine.
//
// Supersedes brand-covers.mjs, which was built for the old light cream theme
// (#fbfaf7) and now clashes with the dark site.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import sharp from "sharp";

for (const f of [".env.local", ".env"]) {
  if (!existsSync(f)) continue;
  for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
    const i = l.indexOf("=");
    if (i < 0 || l.trim().startsWith("#")) continue;
    const k = l.slice(0, i).replace(/^﻿/, "").trim();
    let v = l.slice(i + 1).trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

const W = 1200, H = 630;

// Straight from globals.css — a drawing can hit the palette exactly, which is
// the one thing generated covers can never do.
const BG = "#100f0d", SURF = "#191814", INK = "#f5f2ea";
const ORANGE = "#ff6a3c", ORANGE_HI = "#ff8557", VIOLET = "#a08cff";
const RULE = "rgba(245,242,234,0.16)";

/** Deterministic PRNG so a slug always produces the same dust and glints. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s) => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);

/**
 * A laptop in three-quarter view.
 *
 * Perspective is faked with two trapezoids sharing an edge: the deck narrows
 * toward the back, the lid widens toward the top. That single inversion is what
 * stops it reading as a flat rectangle-on-rectangle icon.
 */
function laptop({ cx, cy, w, glow = 1, dim = 0 }) {
  const deck = w * 0.38;          // keyboard depth
  const lid = w * 0.52;           // screen height
  const backHalf = w * 0.38;      // deck narrows going back
  const lidHalf = w * 0.46;       // lid splays out going up

  const bl = [cx - w / 2, cy], br = [cx + w / 2, cy];
  const kl = [cx - backHalf, cy - deck], kr = [cx + backHalf, cy - deck];
  const tl = [cx - lidHalf, cy - deck - lid], tr = [cx + lidHalf, cy - deck - lid];
  const p = (a) => a.map((q) => q.join(",")).join(" ");

  const inset = (a, b, c, d, t) => {
    // Pull a quad inward toward its centre — used for the screen bezel.
    const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
    const f = (q) => [q[0] + (mx - q[0]) * t, q[1] + (my - q[1]) * t];
    return [f(a), f(b), f(c), f(d)];
  };
  const screen = inset(tl, tr, kr, kl, 0.055);

  // Keyboard rows follow the deck's taper, so they sit in the same perspective.
  let keys = "";
  for (let r = 0; r < 4; r++) {
    const t0 = 0.24 + r * 0.17, t1 = t0 + 0.11;
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const rowFrontL = lerp(kl, bl, 1 - t0), rowFrontR = lerp(kr, br, 1 - t0);
    const rowBackL = lerp(kl, bl, 1 - t1), rowBackR = lerp(kr, br, 1 - t1);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const u0 = 0.10 + (i / n) * 0.80, u1 = u0 + 0.055;
      const a = lerp(rowBackL, rowBackR, u0), b = lerp(rowBackL, rowBackR, u1);
      const c = lerp(rowFrontL, rowFrontR, u1), d = lerp(rowFrontL, rowFrontR, u0);
      keys += `<polygon points="${p([a, b, c, d])}" fill="${ORANGE}" opacity="${(0.10 + 0.16 * glow).toFixed(3)}"/>`;
    }
  }

  // Faint UI on the nearest screen only. Enough to read as "switched on"
  // without inviting the eye to look for text that isn't there.
  let ui = "";
  if (glow > 0.9) {
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const [sa, sb, sc, sd] = screen;
    const at = (u, v) => lerp(lerp(sa, sb, u), lerp(sd, sc, u), v);
    const bar = (u0, u1, v, th, op) => {
      const a = at(u0, v), b = at(u1, v), c = at(u1, v + th), d = at(u0, v + th);
      return `<polygon points="${p([a, b, c, d])}" fill="${INK}" opacity="${op}"/>`;
    };
    ui += bar(0.08, 0.42, 0.12, 0.045, 0.28);
    ui += bar(0.08, 0.30, 0.24, 0.035, 0.16);
    ui += bar(0.08, 0.62, 0.34, 0.035, 0.13);
    ui += bar(0.08, 0.50, 0.44, 0.035, 0.11);
    ui += bar(0.08, 0.24, 0.62, 0.06, 0.22);
  }

  // Depth is haze, not transparency. Group opacity made the distant machines
  // see-through, so they blended into each other where they overlapped. Instead
  // each laptop is drawn fully opaque, then veiled with background-coloured
  // copies of its own silhouette — which is what distance actually looks like.
  const veil =
    dim > 0
      ? `<polygon points="${p([tl, tr, kr, kl])}" fill="${BG}" opacity="${dim}"/>` +
        `<polygon points="${p([kl, kr, br, bl])}" fill="${BG}" opacity="${dim}"/>`
      : "";

  return `
  <g>
    <ellipse cx="${cx}" cy="${cy + 10}" rx="${w * 0.58}" ry="${w * 0.05}"
             fill="#000" opacity="0.7" filter="url(#soft)"/>
    <!-- pooled light on the floor: reads as reflection without a second pass -->
    <ellipse cx="${cx}" cy="${cy + 16}" rx="${w * 0.46}" ry="${w * 0.075}"
             fill="${ORANGE}" opacity="${(0.13 * glow).toFixed(3)}" filter="url(#soft)"/>
    <polygon points="${p([tl, tr, kr, kl])}" fill="${SURF}" stroke="${RULE}" stroke-width="2"/>
    <polygon points="${p(screen)}" fill="url(#screenGlow)" opacity="${(0.5 + 0.5 * glow).toFixed(2)}"/>
    ${ui}
    <!-- bright hairline along the lid's top edge: the light source's signature -->
    <line x1="${tl[0]}" y1="${tl[1]}" x2="${tr[0]}" y2="${tr[1]}"
          stroke="${ORANGE_HI}" stroke-width="2" opacity="${(0.35 + 0.5 * glow).toFixed(2)}"/>
    <polygon points="${p([kl, kr, br, bl])}" fill="url(#deck)" stroke="${RULE}" stroke-width="2"/>
    ${keys}
    <line x1="${bl[0]}" y1="${bl[1]}" x2="${br[0]}" y2="${br[1]}" stroke="${ORANGE}" stroke-width="2.5" opacity="${(0.45 + 0.5 * glow).toFixed(2)}"/>
    ${veil}
  </g>`;
}

function svg(slug) {
  const r = rng(hash(slug));

  // Dust motes: the one concession to texture. Deterministic per slug.
  let dust = "";
  for (let i = 0; i < 70; i++) {
    const x = (r() * W) | 0, y = (r() * H) | 0;
    dust += `<circle cx="${x}" cy="${y}" r="${(r() * 1.3 + 0.3).toFixed(2)}" fill="${INK}" opacity="${(r() * 0.14 + 0.02).toFixed(3)}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
    <!-- Kept tight and to the upper right: a broad wash greys out the blacks
         and the whole cover turns muddy brown. -->
    <radialGradient id="wash" cx="88%" cy="10%" r="52%">
      <stop offset="0%" stop-color="${ORANGE}" stop-opacity="0.26"/>
      <stop offset="50%" stop-color="${ORANGE}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wash2" cx="4%" cy="96%" r="42%">
      <stop offset="0%" stop-color="${VIOLET}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="${VIOLET}" stop-opacity="0"/>
    </radialGradient>
    <!-- A lit screen is mostly dark with light pooling in one corner. A flat
         orange fill is what made these read as plastic slabs. -->
    <linearGradient id="screenGlow" x1="0.06" y1="0" x2="0.72" y2="1">
      <stop offset="0%" stop-color="${ORANGE_HI}" stop-opacity="0.72"/>
      <stop offset="18%" stop-color="${ORANGE}" stop-opacity="0.26"/>
      <stop offset="46%" stop-color="#3a1a0e" stop-opacity="0.86"/>
      <stop offset="100%" stop-color="#130c08" stop-opacity="0.97"/>
    </linearGradient>
    <linearGradient id="deck" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#22201b"/>
      <stop offset="100%" stop-color="#14130f"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${SURF}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${BG}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect width="${W}" height="${H}" fill="url(#wash)"/>
  <rect width="${W}" height="${H}" fill="url(#wash2)"/>
  ${dust}

  <!-- floor plane the machines sit on -->
  <rect x="0" y="430" width="${W}" height="200" fill="url(#floor)"/>
  <line x1="0" y1="430" x2="${W}" y2="430" stroke="${RULE}" stroke-width="1.5"/>

  <!-- Receding diagonal, furthest and dimmest first. Weighted to the right so
       the left third stays dark and empty for the headline overlay. -->
  ${laptop({ cx: 1002, cy: 382, w: 205, glow: 0.38, dim: 0.55 })}
  ${laptop({ cx: 858, cy: 452, w: 292, glow: 0.68, dim: 0.26 })}
  ${laptop({ cx: 628, cy: 548, w: 415, glow: 1.0, dim: 0 })}

  <!-- brand furniture carried over from brand-covers.mjs -->
  <g stroke="${ORANGE}" stroke-width="4" fill="none" opacity="0.9">
    <path d="M64 104 v-40 h40"/>
    <path d="M${W - 104} 64 h40 v40"/>
    <path d="M64 ${H - 104} v40 h40"/>
    <path d="M${W - 64} ${H - 104} v40 h-40"/>
  </g>
  <rect x="0" y="${H - 4}" width="${W}" height="4" fill="${ORANGE}" opacity="0.65"/>
</svg>`;
}

async function main() {
  const [slug, mode = "preview"] = process.argv.slice(2);
  if (!slug) {
    console.error("usage: node scripts/vector-cover.mjs <slug> [preview|publish]");
    process.exit(1);
  }

  const buf = await sharp(Buffer.from(svg(slug)))
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toBuffer();

  if (mode !== "publish") {
    mkdirSync("_covers-preview", { recursive: true });
    const out = path.join("_covers-preview", `vec-${slug}.jpg`);
    writeFileSync(out, buf);
    const m = await sharp(buf).metadata();
    console.log(`preview: ${out}  ${m.width}x${m.height}  ${(buf.length / 1024).toFixed(0)}KB`);
    return;
  }

  // Same production-DB discipline as post-cover.ts: .env.local wins, host printed.
  let url;
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = l.match(/^﻿?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m && !url) url = m[1].trim().replace(/^["']|["']$/g, "");
    }
    if (url) break;
  }
  console.log(`database: ${url.replace(/^.*@([^/?]+).*$/, "$1")}`);

  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasources: { db: { url } } });
  const post = await db.post.findUnique({ where: { slug }, select: { id: true, title: true, coverImage: true } });
  if (!post) {
    console.error(`No post with slug "${slug}".`);
    await db.$disconnect();
    process.exit(1);
  }
  const { put } = await import("@vercel/blob");
  const blob = await put(`covers/${slug}.jpg`, buf, {
    access: "public",
    contentType: "image/jpeg",
    addRandomSuffix: true,
  });
  console.log(`previous: ${post.coverImage ?? "(none)"}`);
  await db.post.update({ where: { id: post.id }, data: { coverImage: blob.url } });
  console.log(`new:      ${blob.url}  (${(buf.length / 1024).toFixed(0)}KB)`);
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
