// Dark-theme post covers, matching the live site rather than the older light
// "-v3" batch (those render at ~242/255 brightness and read as white slabs on
// the dark layout). Palette is taken straight from globals.css.
//
//   node scripts/dark-cover.mjs preview
//   node scripts/dark-cover.mjs publish
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import sharp from "sharp";

for (const f of [".env.local", ".env"]) {
  if (!existsSync(f)) continue;
  for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
    const i = l.indexOf("=");
    if (i < 0 || l.trim().startsWith("#")) continue;
    const k = l.slice(0, i).trim();
    let v = l.slice(i + 1).trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

const BG = "#0a0a0a", ORANGE = "#ff4a1c", INK = "#f5f3ef", DIM = "#8f8a80", LINE = "#2a2724";
const W = 1200, H = 630;

let seed = 1;
const rng = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function frame(motif, { eyebrow, line1, line2, accentWord, seedVal }) {
  seed = seedVal;
  let stars = "";
  for (let i = 0; i < 70; i++) {
    const x = Math.round(rng() * W), y = Math.round(rng() * H);
    const r = (rng() < 0.18 ? 1.5 : 0.9).toFixed(2);
    const fill = rng() < 0.15 ? ORANGE : INK;
    const op = (0.1 + rng() * 0.26).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"/>`;
  }
  return [
    `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`,
    `<defs>`,
    `<radialGradient id="glow" cx="78%" cy="18%" r="68%">`,
    `<stop offset="0%" stop-color="${ORANGE}" stop-opacity="0.20"/>`,
    `<stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>`,
    `</radialGradient>`,
    `<radialGradient id="glow2" cx="10%" cy="95%" r="60%">`,
    `<stop offset="0%" stop-color="${ORANGE}" stop-opacity="0.08"/>`,
    `<stop offset="100%" stop-color="${ORANGE}" stop-opacity="0"/>`,
    `</radialGradient>`,
    `</defs>`,
    `<rect width="${W}" height="${H}" fill="${BG}"/>`,
    `<rect width="${W}" height="${H}" fill="url(#glow)"/>`,
    `<rect width="${W}" height="${H}" fill="url(#glow2)"/>`,
    stars,
    `<g transform="translate(905 320) scale(0.92)">${motif}</g>`,
    `<text x="80" y="150" font-family="monospace" font-size="19" letter-spacing="4.5" fill="${ORANGE}">${esc(eyebrow)}</text>`,
    `<text x="78" y="250" font-family="Georgia, serif" font-size="64" font-weight="700" fill="${INK}">${esc(line1)}</text>`,
    `<text x="78" y="332" font-family="Georgia, serif" font-size="64" font-weight="700" fill="${INK}">${esc(line2)}<tspan dx="18" fill="${ORANGE}">${esc(accentWord)}</tspan></text>`,
    `<rect x="80" y="382" width="86" height="4" fill="${ORANGE}"/>`,
    `<text x="80" y="438" font-family="monospace" font-size="20" fill="${DIM}">toptechs.space</text>`,
    `<g stroke="${ORANGE}" stroke-width="3.5" fill="none" opacity="0.85">`,
    `<path d="M52 104 v-44 h44"/><path d="M1104 60 h44 v44"/>`,
    `<path d="M52 526 v44 h44"/><path d="M1148 526 v44 h-44"/>`,
    `</g>`,
    `<rect x="0" y="626" width="${W}" height="4" fill="${ORANGE}" opacity="0.6"/>`,
    `</svg>`,
  ].join("\n");
}

/** Purifier: tower with a circular grille, clean air rising, dust drawn in. */
function purifier() {
  let arcs = "";
  for (let i = 0; i < 4; i++) {
    const o = i * 26;
    const op = (0.75 - i * 0.16).toFixed(2);
    arcs += `<path d="M${-58 + o / 3} ${-128 - o} q58 -34 116 0" stroke="${ORANGE}" stroke-width="3" fill="none" opacity="${op}" stroke-linecap="round"/>`;
  }
  let dots = "";
  for (let i = 0; i < 14; i++) {
    const x = (-210 + rng() * 120).toFixed(0);
    const y = (-60 + rng() * 190).toFixed(0);
    const r = (1.8 + rng() * 2.4).toFixed(1);
    const op = (0.3 + rng() * 0.4).toFixed(2);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${DIM}" opacity="${op}"/>`;
  }
  return [
    dots, arcs,
    `<rect x="-80" y="-112" width="160" height="250" rx="26" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-80" y="-112" width="160" height="250" rx="26" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.55"/>`,
    `<circle cx="0" cy="10" r="58" fill="none" stroke="${ORANGE}" stroke-width="3"/>`,
    `<circle cx="0" cy="10" r="40" fill="none" stroke="${ORANGE}" stroke-width="2" opacity="0.6"/>`,
    `<circle cx="0" cy="10" r="22" fill="none" stroke="${ORANGE}" stroke-width="2" opacity="0.35"/>`,
    `<circle cx="0" cy="10" r="6" fill="${ORANGE}"/>`,
    `<rect x="-34" y="-86" width="68" height="9" rx="4.5" fill="${ORANGE}" opacity="0.85"/>`,
    `<rect x="-34" y="104" width="44" height="7" rx="3.5" fill="${DIM}" opacity="0.6"/>`,
    `<g stroke="${DIM}" stroke-width="3" opacity="0.5" stroke-linecap="round">`,
    `<path d="M-62 -60 h-0.1"/><path d="M-64 -40 v40"/><path d="M-52 -34 v28"/>`,
    `<path d="M64 -40 v40"/><path d="M52 -34 v28"/>`,
    `</g>`,
  ].join("\n");
}

/** Air fryer: basket unit with a dial, a drawer of food, and heat swirls. */
function fryer() {
  let heat = "";
  for (let i = 0; i < 3; i++) {
    const x = -46 + i * 46;
    const op = (0.8 - i * 0.18).toFixed(2);
    heat += `<path d="M${x} -150 q-16 -22 0 -44 q16 -22 0 -44" stroke="${ORANGE}" stroke-width="3" fill="none" opacity="${op}" stroke-linecap="round"/>`;
  }
  let food = "";
  for (let i = 0; i < 6; i++) {
    const x = -52 + (i % 3) * 42 + (i > 2 ? 18 : 0);
    const y = 46 + Math.floor(i / 3) * 26;
    const op = (0.5 + rng() * 0.4).toFixed(2);
    const rot = (rng() * 40 - 20).toFixed(0);
    food += `<rect x="${x}" y="${y}" width="30" height="11" rx="5.5" fill="${ORANGE}" opacity="${op}" transform="rotate(${rot} ${x + 15} ${y + 5})"/>`;
  }
  return [
    heat,
    `<rect x="-104" y="-116" width="208" height="236" rx="34" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-104" y="-116" width="208" height="236" rx="34" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.55"/>`,
    `<circle cx="0" cy="-64" r="30" fill="none" stroke="${ORANGE}" stroke-width="3"/>`,
    `<path d="M0 -84 v20 l14 10" stroke="${ORANGE}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<rect x="-84" y="8" width="168" height="98" rx="18" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2.5" opacity="0.9"/>`,
    food,
    `<rect x="-30" y="118" width="60" height="13" rx="6.5" fill="${ORANGE}" opacity="0.9"/>`,
    `<rect x="-62" y="-14" width="124" height="4" rx="2" fill="${DIM}" opacity="0.4"/>`,
  ].join("\n");
}


/** Earbuds: one bud out of the case, with sound arcs. */
function earbuds() {
  let waves = "";
  for (let i = 0; i < 3; i++) {
    const r = 46 + i * 22;
    const op = (0.7 - i * 0.18).toFixed(2);
    waves += `<path d="M${-96 - r * 0.25} ${-30} a${r} ${r} 0 0 0 0 ${r * 1.1}" stroke="${ORANGE}" stroke-width="3" fill="none" opacity="${op}" stroke-linecap="round" transform="rotate(180 -96 0)"/>`;
  }
  return [
    waves,
    // charging case
    `<rect x="-30" y="10" width="130" height="104" rx="26" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-30" y="10" width="130" height="104" rx="26" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<path d="M-30 44 h130" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<circle cx="35" cy="92" r="5" fill="${ORANGE}" opacity="0.85"/>`,
    // the bud itself
    `<g transform="translate(-24 -74) rotate(-18)">`,
    `<circle cx="0" cy="0" r="32" fill="#131211" stroke="${ORANGE}" stroke-width="3"/>`,
    `<circle cx="0" cy="0" r="14" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.75"/>`,
    `<rect x="-9" y="24" width="18" height="60" rx="9" fill="#131211" stroke="${ORANGE}" stroke-width="3"/>`,
    `</g>`,
  ].join("\n");
}

/** Smartwatch: case, strap and a heart-rate trace on the dial. */
function smartwatch() {
  return [
    `<rect x="-34" y="-146" width="68" height="56" rx="16" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-34" y="90" width="68" height="56" rx="16" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-78" y="-96" width="156" height="192" rx="40" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-78" y="-96" width="156" height="192" rx="40" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.55"/>`,
    `<rect x="-58" y="-74" width="116" height="148" rx="28" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.6"/>`,
    `<rect x="78" y="-22" width="12" height="32" rx="6" fill="${ORANGE}" opacity="0.9"/>`,
    `<path d="M-42 6 h20 l10 -30 l14 56 l12 -34 l10 14 h22" stroke="${ORANGE}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<rect x="-34" y="-54" width="44" height="7" rx="3.5" fill="${DIM}" opacity="0.55"/>`,
    `<rect x="-34" y="46" width="30" height="7" rx="3.5" fill="${DIM}" opacity="0.4"/>`,
  ].join("\n");
}

/** Power bank: brick body, charge-level bars and a bolt. */
function powerbank() {
  let cells = "";
  for (let i = 0; i < 4; i++) {
    const y = 40 + i * 22;
    cells += `<rect x="-30" y="${y}" width="60" height="10" rx="5" fill="${ORANGE}" opacity="${i < 3 ? 0.9 : 0.25}"/>`;
  }
  return [
    `<rect x="-15" y="-154" width="30" height="20" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-66" y="-138" width="132" height="276" rx="30" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-66" y="-138" width="132" height="276" rx="30" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<path d="M8 -106 l-38 68 h26 l-10 60 l40 -72 h-27 z" fill="${ORANGE}" opacity="0.9"/>`,
    cells,
  ].join("\n");
}

/** Tablet: slab, bezel and a little content on the screen. */
function tablet() {
  return [
    `<rect x="-112" y="-148" width="224" height="296" rx="24" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-112" y="-148" width="224" height="296" rx="24" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<rect x="-92" y="-124" width="184" height="236" rx="10" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.6"/>`,
    `<rect x="-30" y="126" width="60" height="7" rx="3.5" fill="${DIM}" opacity="0.55"/>`,
    `<rect x="-70" y="-98" width="104" height="9" rx="4.5" fill="${ORANGE}" opacity="0.8"/>`,
    `<rect x="-70" y="-76" width="140" height="7" rx="3.5" fill="${DIM}" opacity="0.5"/>`,
    `<rect x="-70" y="-58" width="118" height="7" rx="3.5" fill="${DIM}" opacity="0.4"/>`,
    `<rect x="-70" y="-24" width="140" height="92" rx="8" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.55"/>`,
    `<path d="M-34 38 l24 -28 l18 22 l16 -18 l26 32 z" fill="${ORANGE}" opacity="0.7"/>`,
  ].join("\n");
}

/** Projector: body, lens and a widening beam. */
function projector() {
  let beams = "";
  for (let i = 0; i < 3; i++) {
    beams += `<path d="M44 -${16 + i * 5} L152 -${58 + i * 22} L152 ${58 + i * 22} L44 ${16 + i * 5} z" fill="${ORANGE}" opacity="${(0.34 - i * 0.09).toFixed(2)}"/>`;
  }
  return [
    beams,
    `<rect x="-142" y="-68" width="186" height="136" rx="24" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-142" y="-68" width="186" height="136" rx="24" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<circle cx="8" cy="0" r="42" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="3"/>`,
    `<circle cx="8" cy="0" r="24" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.8"/>`,
    `<circle cx="8" cy="0" r="9" fill="${ORANGE}" opacity="0.9"/>`,
    `<rect x="-116" y="-44" width="46" height="8" rx="4" fill="${DIM}" opacity="0.5"/>`,
    `<circle cx="-108" cy="42" r="7" fill="${ORANGE}" opacity="0.85"/>`,
  ].join("\n");
}

/** CCTV: wall mount, bullet body, lens and a field-of-view fan. */
function cctv() {
  let arcs = "";
  for (let i = 0; i < 3; i++) {
    const r = 56 + i * 24;
    arcs += `<path d="M72 ${-r * 0.6} a${r} ${r} 0 0 1 0 ${r * 1.2}" stroke="${ORANGE}" stroke-width="3" fill="none" opacity="${(0.6 - i * 0.16).toFixed(2)}" stroke-linecap="round"/>`;
  }
  return [
    arcs,
    `<rect x="-132" y="-112" width="18" height="98" rx="9" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-150" y="-132" width="54" height="22" rx="10" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-116" y="-48" width="180" height="98" rx="36" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-116" y="-48" width="180" height="98" rx="36" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<circle cx="38" cy="1" r="34" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="3"/>`,
    `<circle cx="38" cy="1" r="17" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.8"/>`,
    `<circle cx="31" cy="-7" r="6" fill="${ORANGE}" opacity="0.9"/>`,
    `<circle cx="-88" cy="1" r="6" fill="${ORANGE}" opacity="0.5"/>`,
    `<circle cx="-68" cy="1" r="6" fill="${ORANGE}" opacity="0.35"/>`,
  ].join("\n");
}

/** Gaming monitor: ultrawide panel on a stand with a frame-rate trace. */
function gamingMonitor() {
  return [
    `<rect x="-168" y="-104" width="336" height="196" rx="16" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-168" y="-104" width="336" height="196" rx="16" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<rect x="-150" y="-86" width="300" height="160" rx="8" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.55"/>`,
    `<path d="M-124 20 l34 0 l20 -58 l24 94 l22 -72 l18 36 l20 -20 h110" stroke="${ORANGE}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<rect x="-26" y="92" width="52" height="40" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-78" y="128" width="156" height="16" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<circle cx="130" cy="-66" r="6" fill="${ORANGE}" opacity="0.85"/>`,
  ].join("\n");
}

/** Gaming laptop: open lid, keyboard deck and a glow under the chassis. */
function gamingLaptop() {
  let glow = "";
  for (let i = 0; i < 3; i++) {
    glow += `<rect x="${-150 + i * 6}" y="${118 + i * 7}" width="${300 - i * 12}" height="4" rx="2" fill="${ORANGE}" opacity="${(0.4 - i * 0.12).toFixed(2)}"/>`;
  }
  // "Best Gaming Laptops" is the longest headline of the set, so this motif is
  // scaled down and nudged right to keep clear of the final word.
  return [
    `<g transform="translate(34 0) scale(0.82)">`,
    `<rect x="-140" y="-118" width="280" height="186" rx="12" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-140" y="-118" width="280" height="186" rx="12" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<rect x="-124" y="-102" width="248" height="154" rx="6" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.55"/>`,
    `<path d="M-96 6 l28 0 l18 -46 l20 76 l20 -58 l16 28 h88" stroke="${ORANGE}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M-176 68 h352 l22 44 h-396 z" fill="#131211" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`,
    `<rect x="-60" y="84" width="120" height="8" rx="4" fill="${DIM}" opacity="0.45"/>`,
    glow,
    `</g>`,
  ].join("\n");
}

/** Fitness band: slim strap, narrow screen and a step/pulse trace. */
function fitnessBand() {
  return [
    `<rect x="-30" y="-158" width="60" height="78" rx="14" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-30" y="80" width="60" height="78" rx="14" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-52" y="-92" width="104" height="184" rx="34" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-52" y="-92" width="104" height="184" rx="34" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.55"/>`,
    `<rect x="-36" y="-74" width="72" height="148" rx="26" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.6"/>`,
    `<path d="M-24 -8 h12 l8 -26 l12 50 l10 -30 l8 12 h12" stroke="${ORANGE}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<circle cx="0" cy="48" r="9" fill="none" stroke="${ORANGE}" stroke-width="2.6" opacity="0.8"/>`,
    `<rect x="-22" y="-52" width="30" height="6" rx="3" fill="${DIM}" opacity="0.5"/>`,
  ].join("\n");
}

/** Geyser: wall-mounted tank, inlet/outlet pipes and a heat indicator. */
function geyser() {
  let drops = "";
  for (let i = 0; i < 3; i++) {
    drops += `<path d="M${104 + i * 26} ${72 + i * 16} c0 0 -11 14 -11 21 a11 11 0 0 0 22 0 c0 -7 -11 -21 -11 -21 z" fill="${ORANGE}" opacity="${(0.6 - i * 0.16).toFixed(2)}"/>`;
  }
  return [
    `<rect x="-58" y="-150" width="16" height="44" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="42" y="-150" width="16" height="44" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-86" y="-114" width="172" height="250" rx="60" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-86" y="-114" width="172" height="250" rx="60" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<circle cx="0" cy="-26" r="40" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2.6" opacity="0.75"/>`,
    `<path d="M-18 -26 h10 l7 -20 l10 38 l8 -22 l6 10 h9" stroke="${ORANGE}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<rect x="-34" y="52" width="68" height="10" rx="5" fill="${DIM}" opacity="0.45"/>`,
    `<circle cx="0" cy="92" r="9" fill="${ORANGE}" opacity="0.85"/>`,
    drops,
  ].join("\n");
}

/** Room heater: oil-filled radiator fins with heat rising off them. */
function roomHeater() {
  let fins = "";
  for (let i = 0; i < 6; i++) {
    const x = -96 + i * 34;
    fins += `<rect x="${x}" y="-72" width="22" height="156" rx="11" fill="#131211" stroke="${ORANGE}" stroke-width="2.6" opacity="0.72"/>`;
  }
  let waves = "";
  for (let i = 0; i < 3; i++) {
    const x = -62 + i * 56;
    waves += `<path d="M${x} -96 c10 -14 -10 -24 0 -38 c10 -14 -10 -24 0 -38" stroke="${ORANGE}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.62 - i * 0.14).toFixed(2)}"/>`;
  }
  return [
    waves,
    fins,
    `<rect x="-104" y="-84" width="212" height="18" rx="9" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-104" y="78" width="212" height="18" rx="9" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-86" y="104" width="30" height="26" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="56" y="104" width="30" height="26" rx="8" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<circle cx="92" cy="-8" r="8" fill="${ORANGE}" opacity="0.9"/>`,
  ].join("\n");
}

/** Smart TV: wide panel on angled feet, with a play glyph on screen.
 *  Deliberately unlike gamingMonitor(): wider ratio, splayed feet, no trace. */
function smartTv() {
  return [
    `<path d="M-74 118 l-34 34" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="M74 118 l34 34" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>`,
    `<rect x="-184" y="-104" width="368" height="222" rx="14" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-184" y="-104" width="368" height="222" rx="14" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<rect x="-168" y="-88" width="336" height="190" rx="7" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.55"/>`,
    `<circle cx="0" cy="7" r="46" fill="none" stroke="${ORANGE}" stroke-width="3.2" opacity="0.85"/>`,
    `<path d="M-15 -14 l34 21 l-34 21 z" fill="${ORANGE}" opacity="0.9"/>`,
    `<rect x="-150" y="-70" width="46" height="7" rx="3.5" fill="${DIM}" opacity="0.5"/>`,
    `<rect x="-150" y="80" width="30" height="7" rx="3.5" fill="${DIM}" opacity="0.38"/>`,
    `<circle cx="0" cy="132" r="5" fill="${ORANGE}" opacity="0.8"/>`,
  ].join("\n");
}

/** Water purifier: slim wall unit, droplet emblem, tap and a glass filling.
 *  Kept apart from geyser(): taller body, no top pipes, a glass instead of drips. */
function waterPurifier() {
  return [
    `<rect x="-96" y="-150" width="150" height="232" rx="26" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-96" y="-150" width="150" height="232" rx="26" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<path d="M-21 -112 c0 0 -34 40 -34 62 a34 34 0 0 0 68 0 c0 -22 -34 -62 -34 -62 z" fill="none" stroke="${ORANGE}" stroke-width="3.2" opacity="0.9"/>`,
    `<path d="M-38 -48 a18 18 0 0 0 18 18" stroke="${ORANGE}" stroke-width="2.6" fill="none" opacity="0.7" stroke-linecap="round"/>`,
    `<rect x="-70" y="22" width="98" height="8" rx="4" fill="${DIM}" opacity="0.45"/>`,
    `<circle cx="-62" cy="54" r="6" fill="${ORANGE}" opacity="0.85"/>`,
    `<path d="M54 40 h40 a10 10 0 0 1 10 10 v14" stroke="${LINE}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    `<path d="M104 76 c0 0 -6 9 -6 13 a6 6 0 0 0 12 0 c0 -4 -6 -13 -6 -13 z" fill="${ORANGE}" opacity="0.85"/>`,
    `<path d="M78 104 l6 50 h40 l6 -50 z" fill="none" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M82 126 l3 26 h38 l3 -26 z" fill="${ORANGE}" opacity="0.55"/>`,
  ].join("\n");
}

/** Everyday laptop with a processor chip on screen. The chip is the article's
 *  angle (decoding CPU names); no trace or RGB glow, unlike gamingLaptop(). */
function budgetLaptop() {
  let pins = "";
  for (let i = 0; i < 4; i++) {
    const o = -27 + i * 18;
    pins += `<path d="M${o} -76 v-12 M${o} 20 v12 M-48 ${o - 28} h-12 M48 ${o - 28} h12" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  }
  return [
    `<g transform="translate(18 0) scale(0.86)">`,
    `<rect x="-150" y="-128" width="300" height="196" rx="12" fill="#131211" stroke="${LINE}" stroke-width="3"/>`,
    `<rect x="-150" y="-128" width="300" height="196" rx="12" fill="none" stroke="${ORANGE}" stroke-width="2.5" opacity="0.5"/>`,
    `<rect x="-134" y="-112" width="268" height="164" rx="6" fill="#0f0e0d" stroke="${ORANGE}" stroke-width="2" opacity="0.5"/>`,
    pins,
    `<rect x="-48" y="-76" width="96" height="96" rx="10" fill="#131211" stroke="${ORANGE}" stroke-width="3"/>`,
    `<rect x="-26" y="-54" width="52" height="52" rx="5" fill="${ORANGE}" opacity="0.28"/>`,
    `<path d="M-180 68 h360 l16 30 h-392 z" fill="#131211" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`,
    `<rect x="-42" y="78" width="84" height="7" rx="3.5" fill="${DIM}" opacity="0.45"/>`,
    `</g>`,
  ].join("\n");
}

const COVERS = {
  "best-laptop-under-50000": {
    motif: budgetLaptop(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Laptop", line2: "Under", accentWord: "₹50,000", seedVal: 0x1a50,
  },

  "best-water-purifier-for-home": {
    motif: waterPurifier(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Water Purifier", line2: "for", accentWord: "Home", seedVal: 0x3a7e,
  },

  "best-smart-tv-under-30000": {
    motif: smartTv(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Smart TV", line2: "Under", accentWord: "₹30,000", seedVal: 0x7d30,
  },

  "best-geyser-for-home": {
    motif: geyser(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Geyser", line2: "for", accentWord: "Home", seedVal: 0x9e45,
  },
  "best-room-heater": {
    motif: roomHeater(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Room Heater", line2: "in", accentWord: "India", seedVal: 0x4e81,
  },

  "best-gaming-monitor": {
    motif: gamingMonitor(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Gaming Monitor", line2: "in", accentWord: "India", seedVal: 0x6a31,
  },
  "best-gaming-laptops": {
    motif: gamingLaptop(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Gaming Laptops", line2: "in", accentWord: "2026", seedVal: 0x6c41,
  },
  "best-fitness-band": {
    motif: fitnessBand(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Fitness Band", line2: "in", accentWord: "India", seedVal: 0xfb22,
  },

  "best-power-bank": {
    motif: powerbank(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Power Bank", line2: "in", accentWord: "India", seedVal: 0xbb20,
  },
  "best-tablet-under-20000": {
    motif: tablet(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Tablet", line2: "Under", accentWord: "₹20,000", seedVal: 0x7b20,
  },
  "best-projector-for-home": {
    motif: projector(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Projector", line2: "for", accentWord: "Home", seedVal: 0x9405,
  },
  "best-cctv-camera-for-home": {
    motif: cctv(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best CCTV Camera", line2: "for", accentWord: "Home", seedVal: 0xcc70,
  },

  "best-earbuds-under-2000": {
    motif: earbuds(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Earbuds", line2: "Under", accentWord: "₹2,000", seedVal: 0xeb20,
  },
  "best-smartwatch-under-5000": {
    motif: smartwatch(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Smartwatch", line2: "Under", accentWord: "₹5,000", seedVal: 0x5700,
  },
  "best-air-purifier-for-home": {
    motif: purifier(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Air Purifier", line2: "for", accentWord: "Home", seedVal: 0xa17b,
  },
  "best-air-fryer": {
    motif: fryer(), eyebrow: "BUYING GUIDE / 2026",
    line1: "Best Air Fryer", line2: "in", accentWord: "India", seedVal: 0xfa11,
  },
};

const mode = process.argv[2] || "preview";
const outDir = "_covers-preview";
mkdirSync(outDir, { recursive: true });
const rendered = {};
for (const [slug, cfg] of Object.entries(COVERS)) {
  const png = await sharp(Buffer.from(frame(cfg.motif, cfg))).png({ compressionLevel: 9 }).toBuffer();
  const { channels } = await sharp(png).stats();
  const mean = (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
  rendered[slug] = png;
  writeFileSync(path.join(outDir, `${slug}-dark.png`), png);
  console.log(`ok ${slug}  ${(png.length / 1024).toFixed(0)}KB  brightness ${mean.toFixed(0)}/255`);
}

if (mode === "publish") {
  const { put } = await import("@vercel/blob");
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
  for (const [slug, png] of Object.entries(rendered)) {
    const blob = await put(`covers/${slug}-dark.png`, png, {
      access: "public", token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType: "image/png", addRandomSuffix: false, allowOverwrite: true,
    });
    await db.post.update({ where: { slug }, data: { coverImage: blob.url } });
    console.log(`published ${slug} -> ${blob.url}`);
  }
  await db.$disconnect();
} else {
  console.log("\npreview only — run with `publish` to upload");
}
