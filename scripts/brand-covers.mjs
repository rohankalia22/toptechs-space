// Brand cover generator — renders every post cover in the site's design
// system (dark starfield, orange accents, corner brackets) with a per-topic
// geometric motif. SVG → sharp → PNG.
//
//   node scripts/brand-covers.mjs preview   # render all to _covers-preview/
//   node scripts/brand-covers.mjs publish   # upload to Blob + update DB
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

for (const f of [".env.local", ".env"]) {
  if (!existsSync(f)) continue;
  for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
    const i = l.indexOf("="); if (i < 0 || l.trim().startsWith("#")) continue;
    const k = l.slice(0, i).trim(); let v = l.slice(i + 1).trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

const ORANGE = "#c8380e", BRIGHT = "#e0491a", INK = "#14130f", DIM = "#837f74", VIOLET = "#5a4ba8";
const PAPER = "#fbfaf7", PANEL = "#f2efe8", RULE = "#c9c4b8";

let seed = 1;
const rng = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function base(motif, { seedVal = 0xc0ffee, glowX = "88%", accent2 = VIOLET } = {}) {
  seed = seedVal;
  let stars = "";
  for (let i = 0; i < 90; i++) {
    const x = Math.round(rng() * 1200), y = Math.round(rng() * 675);
    const s = rng() < 0.15 ? 2.4 : rng() < 0.5 ? 1.6 : 1;
    stars += `<circle cx="${x}" cy="${y}" r="${(s / 2).toFixed(2)}" fill="${rng() < 0.12 ? ORANGE : INK}" opacity="${(0.16 + rng() * 0.34).toFixed(2)}"/>`;
  }
  return `<svg width="1200" height="675" viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g1" cx="${glowX}" cy="0%" r="70%">
      <stop offset="0%" stop-color="${ORANGE}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="6%" cy="100%" r="65%">
      <stop offset="0%" stop-color="${accent2}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${PANEL}"/>
      <stop offset="100%" stop-color="#e9e5db"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="${PAPER}"/>
  <rect width="1200" height="675" fill="url(#g1)"/>
  <rect width="1200" height="675" fill="url(#g2)"/>
  ${stars}
  ${motif}
  <g stroke="${ORANGE}" stroke-width="4" fill="none">
    <path d="M96 132 v-44 h44"/>
    <path d="M1060 88 h44 v44"/>
    <path d="M96 543 v44 h44"/>
    <path d="M1104 543 v44 h-44"/>
  </g>
  <rect x="0" y="671" width="1200" height="4" fill="${ORANGE}" opacity="0.5"/>
</svg>`;
}

// ---------- motif helpers ----------
const frame = (x, y, w, h, sw = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#body)" stroke="${RULE}" stroke-width="${sw}"/>`;

function phone(x, y, w = 190, h = 380, notch = true) {
  return `${frame(x, y, w, h, 4)}
  <rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="#e9e5db" stroke="#d5d0c4" stroke-width="2"/>
  ${notch ? `<rect x="${x + w / 2 - 28}" y="${y + 22}" width="56" height="10" fill="#d5d0c4"/>` : ""}
  <rect x="${x + 30}" y="${y + 70}" width="${w - 60}" height="12" fill="${DIM}" opacity="0.5"/>
  <rect x="${x + 30}" y="${y + 96}" width="${w - 90}" height="12" fill="${DIM}" opacity="0.32"/>
  <circle cx="${x + w / 2}" cy="${y + h - 42}" r="14" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
}

function laptop(cx, baseY, w = 560) {
  const sh = w * 0.6, sx = cx - w / 2 + 60, sw = w - 120, sy = baseY - sh * 0.62 - 26;
  return `${frame(sx, sy, sw, sh * 0.62, 4)}
  <rect x="${sx + 16}" y="${sy + 16}" width="${sw - 32}" height="${sh * 0.62 - 32}" fill="#e9e5db"/>
  <path d="M${cx - w / 2} ${baseY - 26} h${w} l-34 26 h-${w - 68} z" fill="#ddd8cb" stroke="#c9c4b8" stroke-width="3"/>`;
}

const MOTIFS = {
  // laptop + graduation-ish spark + rupee chip
  "best-laptops-for-students-india-2026": () => `
    ${laptop(600, 520)}
    <rect x="380" y="300" width="180" height="12" fill="${DIM}" opacity="0.45"/>
    <rect x="380" y="326" width="240" height="12" fill="${DIM}" opacity="0.3"/>
    <rect x="660" y="290" width="150" height="90" fill="none" stroke="${ORANGE}" stroke-width="3"/>
    <text x="735" y="352" font-family="Segoe UI, Arial" font-size="52" font-weight="700" fill="${ORANGE}" text-anchor="middle">₹</text>`,
  // laptop casting to a TV
  "how-to-cast-laptop-to-tv": () => `
    ${frame(640, 170, 420, 260, 4)}
    <rect x="656" y="186" width="388" height="228" fill="#e9e5db"/>
    <path d="M700 300 l60 0 M760 300 l-14 -12 M760 300 l-14 12" stroke="${ORANGE}" stroke-width="4" fill="none" opacity="0"/>
    ${laptop(330, 540, 380)}
    <g stroke="${ORANGE}" stroke-width="4" fill="none" stroke-dasharray="2 14" stroke-linecap="round">
      <path d="M470 380 Q560 300 640 300"/>
    </g>
    <circle cx="640" cy="300" r="8" fill="${ORANGE}"/>
    <path d="M820 268 a34 34 0 0 1 0 64 M846 252 a58 58 0 0 1 0 96" stroke="${BRIGHT}" stroke-width="4" fill="none" opacity="0.8"/>`,
  "best-phones-under-15000-india": () => `
    ${phone(430, 160)}
    ${phone(660, 210, 160, 320)}
    <rect x="330" y="430" width="150" height="80" fill="${ORANGE}"/>
    <text x="405" y="486" font-family="Segoe UI, Arial" font-size="44" font-weight="800" fill="#fbfaf7" text-anchor="middle">₹15K</text>`,
  "best-gaming-laptops": () => `
    ${laptop(600, 540, 620)}
    <circle cx="600" cy="330" r="70" fill="none" stroke="${ORANGE}" stroke-width="3.5"/>
    <circle cx="600" cy="330" r="5" fill="${ORANGE}"/>
    <path d="M600 240 v50 M600 370 v50 M510 330 h50 M640 330 h50" stroke="${ORANGE}" stroke-width="3.5"/>
    <rect x="700" y="255" width="110" height="34" fill="none" stroke="${BRIGHT}" stroke-width="3"/>
    <rect x="710" y="264" width="60" height="16" fill="${BRIGHT}" opacity="0.7"/>`,
  "best-budget-smartwatches": () => `
    <rect x="540" y="60" width="120" height="130" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>
    <rect x="516" y="190" width="168" height="230" rx="34" fill="url(#body)" stroke="${ORANGE}" stroke-width="4"/>
    <rect x="540" y="222" width="120" height="166" rx="18" fill="#e9e5db"/>
    <path d="M560 330 h20 l12 -40 l16 66 l12 -26 h20" stroke="${ORANGE}" stroke-width="4" fill="none"/>
    <text x="600" y="278" font-family="Consolas, monospace" font-size="30" fill="${INK}" text-anchor="middle">10:08</text>
    <rect x="540" y="420" width="120" height="150" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>`,
  "best-portable-bluetooth-speakers": () => `
    <rect x="430" y="240" width="340" height="190" rx="90" fill="url(#body)" stroke="#c9c4b8" stroke-width="4"/>
    <circle cx="530" cy="335" r="52" fill="none" stroke="${ORANGE}" stroke-width="4"/>
    <circle cx="530" cy="335" r="24" fill="none" stroke="${ORANGE}" stroke-width="3" opacity="0.7"/>
    <circle cx="670" cy="335" r="34" fill="none" stroke="${DIM}" stroke-width="3" opacity="0.6"/>
    <g stroke="${BRIGHT}" stroke-width="4" fill="none" opacity="0.85">
      <path d="M810 300 a44 44 0 0 1 0 70"/>
      <path d="M840 280 a72 72 0 0 1 0 110"/>
      <path d="M390 300 a44 44 0 0 0 0 70"/>
      <path d="M360 280 a72 72 0 0 0 0 110"/>
    </g>`,
  "best-over-ear-wireless-headphones": () => `
    <path d="M440 400 v-60 a160 160 0 0 1 320 0 v60" fill="none" stroke="${INK}" stroke-width="10"/>
    <rect x="404" y="380" width="80" height="120" rx="24" fill="url(#body)" stroke="${ORANGE}" stroke-width="4"/>
    <rect x="716" y="380" width="80" height="120" rx="24" fill="url(#body)" stroke="${ORANGE}" stroke-width="4"/>
    <path d="M340 560 h520" stroke="#d5d0c4" stroke-width="3"/>
    <rect x="540" y="120" width="120" height="40" fill="${ORANGE}"/>
    <text x="600" y="148" font-family="Segoe UI, Arial" font-size="24" font-weight="800" fill="#fbfaf7" text-anchor="middle">BUDGET</text>`,
  "best-mechanical-keyboards-for-typing": () => {
    let keys = "";
    const rows = [[380, 250, 7], [380, 330, 7], [380, 410, 7]];
    for (const [x0, y, n] of rows)
      for (let i = 0; i < n; i++)
        keys += `<rect x="${x0 + i * 66}" y="${y}" width="56" height="60" rx="6" fill="url(#body)" stroke="${i === 2 && y === 330 ? ORANGE : "#c9c4b8"}" stroke-width="3"/>`;
    return `${keys}
    <rect x="380" y="490" width="428" height="60" rx="6" fill="url(#body)" stroke="${ORANGE}" stroke-width="3"/>
    <rect x="360" y="230" width="470" height="340" fill="none" stroke="#d5d0c4" stroke-width="3"/>`;
  },
  "best-smart-home-devices-for-beginners": () => `
    <path d="M600 170 L800 330 h-50 v190 h-300 v-190 h-50 z" fill="url(#body)" stroke="${INK}" stroke-width="5"/>
    <circle cx="600" cy="400" r="40" fill="none" stroke="${ORANGE}" stroke-width="4"/>
    <circle cx="600" cy="400" r="8" fill="${ORANGE}"/>
    <g stroke="${ORANGE}" stroke-width="2.5" opacity="0.75" fill="none">
      <path d="M600 360 v-60 M640 400 h90 M560 400 h-90 M600 440 v60"/>
    </g>
    <circle cx="600" cy="285" r="9" fill="${BRIGHT}"/>
    <circle cx="730" cy="400" r="9" fill="${BRIGHT}"/>
    <circle cx="470" cy="400" r="9" fill="${BRIGHT}"/>
    <circle cx="600" cy="515" r="9" fill="${BRIGHT}"/>`,
  "best-ai-chatbots": () => `
    <rect x="360" y="220" width="360" height="150" rx="0" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>
    <path d="M420 370 v46 l52 -46 z" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>
    <rect x="395" y="258" width="220" height="12" fill="${DIM}" opacity="0.5"/>
    <rect x="395" y="286" width="160" height="12" fill="${DIM}" opacity="0.35"/>
    <rect x="560" y="330" width="360" height="150" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>
    <path d="M860 480 v46 l-52 -46 z" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>
    <rect x="595" y="368" width="220" height="12" fill="${VIOLET}" opacity="0.7"/>
    <rect x="595" y="396" width="150" height="12" fill="${VIOLET}" opacity="0.45"/>
    <path d="M780 200 l10 26 26 10 -26 10 -10 26 -10 -26 -26 -10 26 -10 z" fill="${ORANGE}"/>`,
  "best-ai-chatbots-for-business": () => `
    <rect x="420" y="330" width="150" height="220" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>
    <rect x="590" y="250" width="190" height="300" fill="url(#body)" stroke="#c9c4b8" stroke-width="3"/>
    ${[0, 1, 2, 3].map((r) => [0, 1].map((c) => `<rect x="${618 + c * 70}" y="${280 + r * 62}" width="40" height="34" fill="${r === 1 && c === 1 ? ORANGE : "#d5d0c4"}"/>`).join("")).join("")}
    ${[0, 1, 2].map((r) => `<rect x="${445}" y="${360 + r * 56}" width="34" height="28" fill="#d5d0c4"/><rect x="${500}" y="${360 + r * 56}" width="34" height="28" fill="#d5d0c4"/>`).join("")}
    <rect x="700" y="150 " width="220" height="90" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>
    <path d="M740 240 v34 l40 -34 z" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>
    <rect x="726" y="178" width="120" height="10" fill="${VIOLET}" opacity="0.7"/>
    <rect x="726" y="200" width="80" height="10" fill="${VIOLET}" opacity="0.45"/>`,
  "best-video-doorbell-cameras": () => `
    <rect x="510" y="150" width="180" height="380" rx="30" fill="url(#body)" stroke="#c9c4b8" stroke-width="4"/>
    <circle cx="600" cy="270" r="62" fill="#e9e5db" stroke="${INK}" stroke-width="4"/>
    <circle cx="600" cy="270" r="30" fill="none" stroke="${ORANGE}" stroke-width="4"/>
    <circle cx="600" cy="270" r="10" fill="${ORANGE}"/>
    <circle cx="600" cy="440" r="26" fill="none" stroke="${BRIGHT}" stroke-width="4"/>
    <circle cx="600" cy="440" r="26" fill="${BRIGHT}" opacity="0.25"/>
    <g stroke="${ORANGE}" stroke-width="3" fill="none" opacity="0.7">
      <path d="M700 240 a70 70 0 0 1 0 60"/>
      <path d="M500 240 a70 70 0 0 0 0 60"/>
    </g>`,
  "best-smart-thermostats": () => `
    <circle cx="600" cy="340" r="150" fill="url(#body)" stroke="#c9c4b8" stroke-width="5"/>
    <circle cx="600" cy="340" r="112" fill="#e9e5db" stroke="#d5d0c4" stroke-width="3"/>
    <path d="M600 228 a112 112 0 0 1 97 168" fill="none" stroke="${ORANGE}" stroke-width="8"/>
    <text x="600" y="358" font-family="Segoe UI, Arial" font-size="64" font-weight="700" fill="${INK}" text-anchor="middle">22°</text>
    <rect x="586" y="396" width="28" height="8" fill="${ORANGE}"/>
    <circle cx="600" cy="340" r="150" fill="none" stroke="${ORANGE}" stroke-width="2" opacity="0.35" stroke-dasharray="4 10"/>`,
  "best-foldable-phones": () => `
    <path d="M450 200 h140 v320 h-140 z" fill="url(#body)" stroke="#c9c4b8" stroke-width="4"/>
    <path d="M590 200 h140 v320 h-140 z" fill="#e9e5db" stroke="${ORANGE}" stroke-width="4"/>
    <path d="M590 200 v320" stroke="${BRIGHT}" stroke-width="3" stroke-dasharray="8 8"/>
    <rect x="612" y="240" width="96" height="10" fill="${DIM}" opacity="0.5"/>
    <rect x="612" y="264" width="66" height="10" fill="${DIM}" opacity="0.35"/>
    <path d="M760 330 a40 40 0 0 1 -40 40" stroke="${ORANGE}" stroke-width="3.5" fill="none"/>`,
  "best-headphones": () => `
    <path d="M440 420 v-70 a160 160 0 0 1 320 0 v70" fill="none" stroke="${ORANGE}" stroke-width="10"/>
    <rect x="404" y="400" width="84" height="130" rx="26" fill="url(#body)" stroke="${INK}" stroke-width="4"/>
    <rect x="712" y="400" width="84" height="130" rx="26" fill="url(#body)" stroke="${INK}" stroke-width="4"/>
    <path d="M330 300 l14 34 34 14 -34 14 -14 34 -14 -34 -34 -14 34 -14 z" fill="${BRIGHT}" opacity="0.9"/>
    <path d="M850 180 l10 24 24 10 -24 10 -10 24 -10 -24 -24 -10 24 -10 z" fill="${ORANGE}" opacity="0.8"/>`,
  "best-budget-phones": () => `
    ${phone(520, 170)}
    <rect x="420" y="440" width="130" height="76" fill="${ORANGE}"/>
    <text x="485" y="492" font-family="Segoe UI, Arial" font-size="42" font-weight="800" fill="#fbfaf7" text-anchor="middle">$</text>
    <path d="M760 250 l-24 130 h44 l-24 130" stroke="${BRIGHT}" stroke-width="5" fill="none"/>`,
  "how-to-screen-record-on-mac": () => `
    ${frame(285, 118, 630, 430, 2)}
    <rect x="285" y="118" width="630" height="46" fill="#f2efe8" stroke="#c9c4b8" stroke-width="2"/>
    <circle cx="318" cy="141" r="7" fill="${ORANGE}"/>
    <circle cx="344" cy="141" r="7" fill="#e0b341"/>
    <circle cx="370" cy="141" r="7" fill="#57b35e"/>
    <rect x="330" y="205" width="540" height="300" fill="none" stroke="${ORANGE}" stroke-width="2.5" stroke-dasharray="14 10" opacity="0.9"/>
    <rect x="330" y="230" width="196" height="56" fill="#fbfaf7" stroke="${ORANGE}" stroke-width="2"/>
    <circle cx="362" cy="258" r="12" fill="${ORANGE}"/>
    <rect x="388" y="243" width="14" height="30" fill="${INK}" opacity="0.9"/>
    <rect x="410" y="243" width="94" height="9" fill="${INK}" opacity="0.75"/>
    <rect x="410" y="262" width="64" height="9" fill="${DIM}" opacity="0.7"/>
    <path d="M540 462 h120 M540 478 h80" stroke="${BRIGHT}" stroke-width="6" opacity="0.6"/>`,
};

const SEEDS = {};
Object.keys(MOTIFS).forEach((slug, i) => (SEEDS[slug] = 0xc0ffee + i * 7919));

async function main() {
  const mode = process.argv[2] || "preview";
  const sharp = (await import("sharp")).default;

  const outDir = path.join(process.cwd(), "_covers-preview");
  mkdirSync(outDir, { recursive: true });

  const rendered = {};
  for (const [slug, fn] of Object.entries(MOTIFS)) {
    const svg = base(fn(), { seedVal: SEEDS[slug], accent2: slug.includes("ai-") || slug.includes("-ai") ? VIOLET : VIOLET });
    const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
    rendered[slug] = png;
    writeFileSync(path.join(outDir, `${slug}.png`), png);
    console.log(`✔ ${slug} (${(png.length / 1024).toFixed(0)} KB)`);
  }

  if (mode !== "publish") {
    console.log(`\nPreviews in _covers-preview/ — run with 'publish' to upload + update DB.`);
    return;
  }

  const { put } = await import("@vercel/blob");
  const { PrismaClient } = await import("@prisma/client");
  const p = new PrismaClient();
  for (const [slug, png] of Object.entries(rendered)) {
    const blob = await put(`covers/${slug}-v3.png`, png, {
      access: "public", contentType: "image/png", addRandomSuffix: false, allowOverwrite: true,
    });
    await p.post.update({ where: { slug }, data: { coverImage: blob.url } });
    console.log(`↑ ${slug} → ${blob.url.split("/").pop()}`);
  }
  await p.$disconnect();
  console.log("\nAll covers published.");
}

main().catch((e) => { console.error("✖", e.message); process.exit(1); });
