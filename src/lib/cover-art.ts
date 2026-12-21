// Animated cover art, drawn in the page as inline SVG.
//
// Every post thumbnail on the public site comes from here. Each cover is the
// dark TopTechs frame (starfield, orange glow, corner brackets, title) plus one
// line-art motif with one movement that shows what the product does.
//
// Why inline SVG rather than an image file: there is nothing to download, the
// titles use the site's own font, and the page's CSS controls the animation, so
// it can pause off screen, pause in hidden deck groups and switch off entirely
// for readers who ask for reduced motion. The keyframes live in globals.css
// under the `cv-` prefix.
//
// The static PNG in Post.coverImage is untouched. It is still the og:image for
// social shares (which cannot animate) and the fallback for any post with no
// entry in COVER_SPECS below.
//
// Add a post: give it an entry in COVER_SPECS, reusing a motif where one fits.
//
// A spec with `photo: true` keeps its motif (the hero's star atlas reads it for
// the constellation) but shows the photographic cover in Post.coverImage
// everywhere instead of the animated art. Used for the Higgsfield covers.

const O = "#ff4a1c"; // orange
const INK = "#f5f3ef";
const DIM = "#8f8a80";
const LINE = "#2a2724";
const BODY = "#131211";
const SCREEN = "#0f0e0d";

type Variant = "full" | "compact";

type Spec = {
  motif: keyof typeof MOTIFS;
  l1: string;
  l2: string;
  acc: string;
  eyebrow?: string;
  /** show Post.coverImage (a photographic cover) instead of the animated art */
  photo?: true;
};

// ---------------------------------------------------------------------------
// helpers

/** Deterministic random numbers, so a cover looks the same on every request. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** `style` attribute for a staggered animation. */
const d = (s: number) => `style="animation-delay:${s.toFixed(2)}s"`;

const panel = (x: number, y: number, w: number, h: number, r: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${O}" stroke-width="2.5" opacity=".5"/>`;

// ---------------------------------------------------------------------------
// motifs — each is centred on (0,0) and fits roughly ±190 by ±165

const MOTIFS = {
  // ---- air purifier: clean air rises off the top, the fan turns
  airPurifier: () => {
    const r = rng(0xa17b);
    let dust = "";
    for (let i = 0; i < 12; i++) {
      dust += `<circle cx="${(-210 + r() * 110).toFixed(0)}" cy="${(-60 + r() * 190).toFixed(0)}" r="${(1.8 + r() * 2.2).toFixed(1)}" fill="${DIM}" opacity="${(0.3 + r() * 0.4).toFixed(2)}"/>`;
    }
    let arcs = "";
    for (let i = 0; i < 4; i++) {
      const o = i * 26;
      arcs += `<path class="cv-rise" ${d(i * 0.75)} d="M${-58 + o / 3} ${-128 - o} q58 -34 116 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.75 - i * 0.16).toFixed(2)}"/>`;
    }
    return `${dust}${arcs}${panel(-80, -112, 160, 250, 26)}
      <circle cx="0" cy="10" r="58" fill="none" stroke="${O}" stroke-width="3"/>
      <circle cx="0" cy="10" r="40" fill="none" stroke="${O}" stroke-width="2" opacity=".6"/>
      <path class="cv-spin" d="M0 -12 V32 M-22 10 H22" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <circle cx="0" cy="10" r="6" fill="${O}"/>
      <rect x="-34" y="-86" width="68" height="9" rx="4.5" fill="${O}" opacity=".85"/>
      <rect x="-34" y="104" width="44" height="7" rx="3.5" fill="${DIM}" opacity=".6"/>`;
  },

  // ---- air fryer: heat rises, the food in the basket bobs
  airFryer: () => {
    let heat = "";
    for (let i = 0; i < 3; i++) {
      heat += `<path class="cv-rise" ${d(i)} d="M${-46 + i * 46} -150 q-16 -22 0 -44 q16 -22 0 -44" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.8 - i * 0.18).toFixed(2)}"/>`;
    }
    const r = rng(0xfa11);
    let food = "";
    for (let i = 0; i < 6; i++) {
      const x = -52 + (i % 3) * 42 + (i > 2 ? 18 : 0);
      const y = 46 + Math.floor(i / 3) * 26;
      food += `<rect x="${x}" y="${y}" width="30" height="11" rx="5.5" fill="${O}" opacity="${(0.5 + r() * 0.4).toFixed(2)}" transform="rotate(${(r() * 40 - 20).toFixed(0)} ${x + 15} ${y + 5})"/>`;
    }
    return `${heat}${panel(-104, -116, 208, 236, 34)}
      <circle cx="0" cy="-64" r="30" fill="none" stroke="${O}" stroke-width="3"/>
      <path d="M0 -84 v20 l14 10" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="-84" y="8" width="168" height="98" rx="18" fill="${SCREEN}" stroke="${O}" stroke-width="2.5" opacity=".9"/>
      <g class="cv-bob">${food}</g>
      <rect x="-30" y="118" width="60" height="13" rx="6.5" fill="${O}" opacity=".9"/>
      <rect x="-62" y="-14" width="124" height="4" rx="2" fill="${DIM}" opacity=".4"/>`;
  },

  // ---- earbuds: sound waves pulse, the bud bobs
  earbuds: () => {
    let waves = "";
    for (let i = 0; i < 3; i++) {
      const r = 46 + i * 22;
      waves += `<path class="cv-seq" ${d(i * 0.25)} d="M${-96 - r * 0.25} -30 a${r} ${r} 0 0 0 0 ${(r * 1.1).toFixed(1)}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.7 - i * 0.18).toFixed(2)}" transform="rotate(180 -96 0)"/>`;
    }
    return `${waves}${panel(-30, 10, 130, 104, 26)}
      <path d="M-30 44 h130" stroke="${O}" stroke-width="2.5" opacity=".5"/>
      <circle class="cv-breathe" cx="35" cy="92" r="5" fill="${O}" opacity=".85"/>
      <g class="cv-bob"><g transform="translate(-24 -74) rotate(-18)">
        <circle cx="0" cy="0" r="32" fill="${BODY}" stroke="${O}" stroke-width="3"/>
        <circle cx="0" cy="0" r="14" fill="none" stroke="${O}" stroke-width="2.5" opacity=".75"/>
        <rect x="-9" y="24" width="18" height="60" rx="9" fill="${BODY}" stroke="${O}" stroke-width="3"/>
      </g></g>`;
  },

  // ---- smartwatch: the heart-rate line draws itself
  smartwatch: () => `
    <rect x="-34" y="-146" width="68" height="56" rx="16" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-34" y="90" width="68" height="56" rx="16" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    ${panel(-78, -96, 156, 192, 40)}
    <rect x="-58" y="-74" width="116" height="148" rx="28" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".6"/>
    <rect class="cv-breathe" x="78" y="-22" width="12" height="32" rx="6" fill="${O}" opacity=".9"/>
    <path class="cv-draw" pathLength="1" d="M-42 6 h20 l10 -30 l14 56 l12 -34 l10 14 h22" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-34" y="-54" width="44" height="7" rx="3.5" fill="${DIM}" opacity=".55"/>
    <rect x="-34" y="46" width="30" height="7" rx="3.5" fill="${DIM}" opacity=".4"/>`,

  // ---- fitness band: the heartbeat line draws itself
  fitnessBand: () => `
    <rect x="-30" y="-158" width="60" height="78" rx="14" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-30" y="80" width="60" height="78" rx="14" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    ${panel(-52, -92, 104, 184, 34)}
    <rect x="-36" y="-74" width="72" height="148" rx="26" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".6"/>
    <path class="cv-draw" pathLength="1" d="M-24 -8 h12 l8 -26 l12 50 l10 -30 l8 12 h12" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="cv-breathe" cx="0" cy="48" r="9" fill="none" stroke="${O}" stroke-width="2.6" opacity=".8"/>
    <rect x="-22" y="-52" width="30" height="6" rx="3" fill="${DIM}" opacity=".5"/>`,

  // ---- power bank: charge bars fill bottom-up, the bolt pulses
  powerBank: () => {
    let bars = "";
    for (let i = 0; i < 4; i++) {
      bars += `<rect class="cv-fill" ${d((3 - i) * 0.45)} x="-30" y="${40 + i * 22}" width="60" height="10" rx="5" fill="${O}" opacity="${i < 3 ? 0.9 : 0.25}"/>`;
    }
    return `<rect x="-15" y="-154" width="30" height="20" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      ${panel(-66, -138, 132, 276, 30)}
      <path class="cv-pop" d="M8 -106 l-38 68 h26 l-10 60 l40 -72 h-27 z" fill="${O}" opacity=".9"/>${bars}`;
  },

  // ---- tablet: text lines appear one after another
  tablet: () => `
    ${panel(-112, -148, 224, 296, 24)}
    <rect x="-92" y="-124" width="184" height="236" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".6"/>
    <rect x="-30" y="126" width="60" height="7" rx="3.5" fill="${DIM}" opacity=".55"/>
    <rect class="cv-seq" ${d(0)} x="-70" y="-98" width="104" height="9" rx="4.5" fill="${O}" opacity=".8"/>
    <rect class="cv-seq" ${d(0.3)} x="-70" y="-76" width="140" height="7" rx="3.5" fill="${DIM}" opacity=".5"/>
    <rect class="cv-seq" ${d(0.6)} x="-70" y="-58" width="118" height="7" rx="3.5" fill="${DIM}" opacity=".4"/>
    <rect x="-70" y="-24" width="140" height="92" rx="8" fill="none" stroke="${O}" stroke-width="2.5" opacity=".55"/>
    <path class="cv-breathe" d="M-34 38 l24 -28 l18 22 l16 -18 l26 32 z" fill="${O}" opacity=".7"/>`,

  // ---- projector: the beam flickers like a film starting
  projector: () => {
    let beams = "";
    for (let i = 0; i < 3; i++) {
      beams += `<path d="M44 -${16 + i * 5} L152 -${58 + i * 22} L152 ${58 + i * 22} L44 ${16 + i * 5} z" fill="${O}" opacity="${(0.34 - i * 0.09).toFixed(2)}"/>`;
    }
    return `<g class="cv-flicker">${beams}</g>${panel(-142, -68, 186, 136, 24)}
      <circle cx="8" cy="0" r="42" fill="${SCREEN}" stroke="${O}" stroke-width="3"/>
      <circle cx="8" cy="0" r="24" fill="none" stroke="${O}" stroke-width="2.5" opacity=".8"/>
      <circle class="cv-breathe" cx="8" cy="0" r="9" fill="${O}" opacity=".9"/>
      <rect x="-116" y="-44" width="46" height="8" rx="4" fill="${DIM}" opacity=".5"/>
      <circle cx="-108" cy="42" r="7" fill="${O}" opacity=".85"/>`;
  },

  // ---- CCTV: scan arcs ripple out, the recording light blinks
  cctv: () => {
    let arcs = "";
    for (let i = 0; i < 3; i++) {
      const r = 56 + i * 24;
      arcs += `<path class="cv-out" ${d(i * 0.4)} d="M72 ${-r * 0.6} a${r} ${r} 0 0 1 0 ${r * 1.2}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.6 - i * 0.16).toFixed(2)}"/>`;
    }
    return `${arcs}
      <rect x="-132" y="-112" width="18" height="98" rx="9" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <rect x="-150" y="-132" width="54" height="22" rx="10" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      ${panel(-116, -48, 180, 98, 36)}
      <circle cx="38" cy="1" r="34" fill="${SCREEN}" stroke="${O}" stroke-width="3"/>
      <circle cx="38" cy="1" r="17" fill="none" stroke="${O}" stroke-width="2.5" opacity=".8"/>
      <circle cx="31" cy="-7" r="6" fill="${O}" opacity=".9"/>
      <circle class="cv-blink" cx="-88" cy="1" r="6" fill="${O}"/>
      <circle cx="-68" cy="1" r="6" fill="${O}" opacity=".35"/>`;
  },

  // ---- gaming monitor: the frame-rate line draws itself
  gamingMonitor: () => `
    ${panel(-168, -104, 336, 196, 16)}
    <rect x="-150" y="-86" width="300" height="160" rx="8" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
    <path class="cv-draw" pathLength="1" d="M-124 20 l34 0 l20 -58 l24 94 l22 -72 l18 36 l20 -20 h110" stroke="${O}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-26" y="92" width="52" height="40" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-78" y="128" width="156" height="16" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <circle class="cv-blink" cx="130" cy="-66" r="6" fill="${O}" opacity=".85"/>`,

  // ---- gaming laptop: the frame-rate line draws, the RGB glow breathes
  gamingLaptop: () => `<g transform="translate(34 0) scale(0.82)">
    ${panel(-140, -118, 280, 186, 12)}
    <rect x="-124" y="-102" width="248" height="154" rx="6" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
    <path class="cv-draw" pathLength="1" d="M-96 6 l28 0 l18 -46 l20 76 l20 -58 l16 28 h88" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-176 68 h352 l22 44 h-396 z" fill="${BODY}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-60" y="84" width="120" height="8" rx="4" fill="${DIM}" opacity=".45"/>
    <g class="cv-breathe"><rect x="-150" y="118" width="300" height="4" rx="2" fill="${O}" opacity=".4"/>
    <rect x="-144" y="125" width="288" height="4" rx="2" fill="${O}" opacity=".28"/></g></g>`,

  // ---- geyser: the temperature trace draws, drops fall
  geyser: () => {
    let drops = "";
    for (let i = 0; i < 3; i++) {
      drops += `<path class="cv-drop" ${d(i * 0.4)} d="M${104 + i * 26} ${72 + i * 16} c0 0 -11 14 -11 21 a11 11 0 0 0 22 0 c0 -7 -11 -21 -11 -21 z" fill="${O}" opacity="${(0.6 - i * 0.16).toFixed(2)}"/>`;
    }
    return `<rect x="-58" y="-150" width="16" height="44" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <rect x="42" y="-150" width="16" height="44" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      ${panel(-86, -114, 172, 250, 60)}
      <circle cx="0" cy="-26" r="40" fill="${SCREEN}" stroke="${O}" stroke-width="2.6" opacity=".75"/>
      <path class="cv-draw" pathLength="1" d="M-18 -26 h10 l7 -20 l10 38 l8 -22 l6 10 h9" stroke="${O}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="-34" y="52" width="68" height="10" rx="5" fill="${DIM}" opacity=".45"/>
      <circle class="cv-breathe" cx="0" cy="92" r="9" fill="${O}" opacity=".85"/>${drops}`;
  },

  // ---- room heater: heat waves rise off the fins
  roomHeater: () => {
    let fins = "", waves = "";
    for (let i = 0; i < 6; i++) fins += `<rect x="${-96 + i * 34}" y="-72" width="22" height="156" rx="11" fill="${BODY}" stroke="${O}" stroke-width="2.6" opacity=".72"/>`;
    for (let i = 0; i < 3; i++) waves += `<path class="cv-rise" ${d(i)} d="M${-62 + i * 56} -96 c10 -14 -10 -24 0 -38 c10 -14 -10 -24 0 -38" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.62 - i * 0.14).toFixed(2)}"/>`;
    return `${waves}${fins}
      <rect x="-104" y="-84" width="212" height="18" rx="9" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <rect x="-104" y="78" width="212" height="18" rx="9" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <rect x="-86" y="104" width="30" height="26" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <rect x="56" y="104" width="30" height="26" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <circle class="cv-breathe" cx="92" cy="-8" r="8" fill="${O}" opacity=".9"/>`;
  },

  // ---- smart TV: the play button pulses, a ring spreads
  smartTv: () => `
    <path d="M-74 118 l-34 34" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>
    <path d="M74 118 l34 34" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>
    ${panel(-184, -104, 368, 222, 14)}
    <rect x="-168" y="-88" width="336" height="190" rx="7" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
    <circle class="cv-ring" cx="0" cy="7" r="46" fill="none" stroke="${O}" stroke-width="2.5" opacity="0"/>
    <circle cx="0" cy="7" r="46" fill="none" stroke="${O}" stroke-width="3.2" opacity=".85"/>
    <path class="cv-pop" d="M-15 -14 l34 21 l-34 21 z" fill="${O}" opacity=".9"/>
    <rect x="-150" y="-70" width="46" height="7" rx="3.5" fill="${DIM}" opacity=".5"/>
    <rect x="-150" y="80" width="30" height="7" rx="3.5" fill="${DIM}" opacity=".38"/>
    <circle cx="0" cy="132" r="5" fill="${O}" opacity=".8"/>`,

  // ---- water purifier: a drop falls, the glass fills
  waterPurifier: () => `
    ${panel(-96, -150, 150, 232, 26)}
    <path class="cv-breathe" d="M-21 -112 c0 0 -34 40 -34 62 a34 34 0 0 0 68 0 c0 -22 -34 -62 -34 -62 z" fill="none" stroke="${O}" stroke-width="3.2" opacity=".9"/>
    <path d="M-38 -48 a18 18 0 0 0 18 18" stroke="${O}" stroke-width="2.6" fill="none" opacity=".7" stroke-linecap="round"/>
    <rect x="-70" y="22" width="98" height="8" rx="4" fill="${DIM}" opacity=".45"/>
    <circle cx="-62" cy="54" r="6" fill="${O}" opacity=".85"/>
    <path d="M54 40 h40 a10 10 0 0 1 10 10 v14" stroke="${LINE}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path class="cv-drop" d="M104 76 c0 0 -6 9 -6 13 a6 6 0 0 0 12 0 c0 -4 -6 -13 -6 -13 z" fill="${O}" opacity=".85"/>
    <path class="cv-fillup" d="M82 126 l3 26 h38 l3 -26 z" fill="${O}" opacity=".55"/>
    <path d="M78 104 l6 50 h40 l6 -50 z" fill="none" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`,

  // ---- budget laptop: the chip's pins light in sequence
  chipLaptop: () => {
    let pins = "";
    for (let i = 0; i < 4; i++) {
      const o = -27 + i * 18;
      pins += `<path class="cv-seq" ${d(i * 0.25)} d="M${o} -76 v-12 M${o} 20 v12 M-48 ${o - 28} h-12 M48 ${o - 28} h12" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    }
    return `<g transform="translate(18 0) scale(0.86)">${panel(-150, -128, 300, 196, 12)}
      <rect x="-134" y="-112" width="268" height="164" rx="6" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
      ${pins}
      <rect x="-48" y="-76" width="96" height="96" rx="10" fill="${BODY}" stroke="${O}" stroke-width="3"/>
      <rect class="cv-breathe" x="-26" y="-54" width="52" height="52" rx="5" fill="${O}" opacity=".4"/>
      <path d="M-180 68 h360 l16 30 h-392 z" fill="${BODY}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-42" y="78" width="84" height="7" rx="3.5" fill="${DIM}" opacity=".45"/></g>`;
  },

  // ---- student laptop: a document types itself, the cursor blinks
  studyLaptop: () => `<g transform="translate(18 0) scale(0.86)">${panel(-150, -128, 300, 196, 12)}
    <rect x="-134" y="-112" width="268" height="164" rx="6" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
    <rect x="-100" y="-86" width="200" height="120" rx="6" fill="none" stroke="${O}" stroke-width="2.2" opacity=".55"/>
    <rect class="cv-seq" ${d(0)} x="-82" y="-68" width="96" height="9" rx="4.5" fill="${O}" opacity=".85"/>
    <rect class="cv-seq" ${d(0.35)} x="-82" y="-46" width="150" height="6" rx="3" fill="${DIM}" opacity=".55"/>
    <rect class="cv-seq" ${d(0.7)} x="-82" y="-30" width="132" height="6" rx="3" fill="${DIM}" opacity=".5"/>
    <rect class="cv-seq" ${d(1.05)} x="-82" y="-14" width="110" height="6" rx="3" fill="${DIM}" opacity=".45"/>
    <rect class="cv-blink" x="34" y="-17" width="3" height="12" fill="${O}"/>
    <path d="M-180 68 h360 l16 30 h-392 z" fill="${BODY}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-42" y="78" width="84" height="7" rx="3.5" fill="${DIM}" opacity=".45"/></g>`,

  // ---- cast laptop to TV: signal arcs travel from the laptop to the TV
  cast: () => {
    let arcs = "";
    for (let i = 0; i < 3; i++) {
      const r = 22 + i * 18;
      arcs += `<path class="cv-seq" ${d(i * 0.3)} d="M${-70 + r * 0.7} ${-12 - r * 0.7} a${r} ${r} 0 0 1 ${r * 0.6} ${r * 0.9}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
    }
    return `${panel(-20, -140, 210, 128, 10)}
      <rect x="-8" y="-128" width="186" height="104" rx="5" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
      <path class="cv-pop" d="M75 -92 l26 16 l-26 16 z" fill="${O}" opacity=".85"/>
      <path d="M55 -12 l-12 22 M125 -12 l12 22" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>
      ${arcs}
      <g transform="translate(-100 70)">${panel(-86, -60, 172, 104, 8)}
      <rect x="-74" y="-48" width="148" height="80" rx="4" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
      <path d="M-110 44 h220 l12 18 h-244 z" fill="${BODY}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></g>`;
  },

  // ---- phone: signal bars light up one after another
  phone: () => {
    let bars = "";
    for (let i = 0; i < 4; i++) {
      const h = 14 + i * 12;
      bars += `<rect class="cv-seq" ${d(i * 0.3)} x="${-34 + i * 20}" y="${44 - h}" width="12" height="${h}" rx="3" fill="${O}" opacity="${(0.55 + i * 0.12).toFixed(2)}"/>`;
    }
    return `${panel(-74, -150, 148, 300, 26)}
      <rect x="-58" y="-128" width="116" height="252" rx="14" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
      <rect x="-20" y="-120" width="40" height="8" rx="4" fill="${LINE}"/>
      ${bars}
      <rect x="-34" y="66" width="68" height="7" rx="3.5" fill="${DIM}" opacity=".5"/>
      <rect x="-34" y="82" width="46" height="7" rx="3.5" fill="${DIM}" opacity=".35"/>
      <circle class="cv-breathe" cx="0" cy="-74" r="16" fill="none" stroke="${O}" stroke-width="2.6" opacity=".7"/>`;
  },

  // ---- foldable phone: the right half folds toward the hinge
  foldable: () => `
    ${panel(-150, -130, 146, 260, 20)}
    <rect x="-136" y="-116" width="118" height="232" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
    <g class="cv-fold">${panel(6, -130, 146, 260, 20)}
    <rect x="20" y="-116" width="118" height="232" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
    <rect x="40" y="-60" width="78" height="8" rx="4" fill="${O}" opacity=".7"/>
    <rect x="40" y="-42" width="56" height="6" rx="3" fill="${DIM}" opacity=".5"/></g>
    <rect x="-6" y="-124" width="12" height="248" rx="6" fill="${O}" opacity=".85"/>
    <rect x="-110" y="-60" width="70" height="8" rx="4" fill="${DIM}" opacity=".5"/>`,

  // ---- bluetooth speaker: sound waves leave both sides
  speaker: () => {
    let waves = "";
    for (let i = 0; i < 3; i++) {
      const r = 34 + i * 20;
      waves += `<path class="cv-out" ${d(i * 0.35)} d="M${150 + i * 6} ${-r * 0.7} a${r} ${r} 0 0 1 0 ${r * 1.4}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.65 - i * 0.15).toFixed(2)}"/>`;
      waves += `<path class="cv-out-l" ${d(i * 0.35)} d="M${-150 - i * 6} ${-r * 0.7} a${r} ${r} 0 0 0 0 ${r * 1.4}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.65 - i * 0.15).toFixed(2)}"/>`;
    }
    let grille = "";
    for (let row = 0; row < 3; row++) for (let col = 0; col < 9; col++) {
      grille += `<circle cx="${-88 + col * 22}" cy="${-22 + row * 22}" r="3.2" fill="${DIM}" opacity=".45"/>`;
    }
    return `${waves}${panel(-128, -70, 256, 140, 60)}${grille}
      <rect class="cv-breathe" x="-30" y="48" width="60" height="7" rx="3.5" fill="${O}" opacity=".85"/>`;
  },

  // ---- headphones: sound pulses out from both ear cups
  headphones: () => {
    let waves = "";
    for (let i = 0; i < 2; i++) {
      const r = 26 + i * 18;
      waves += `<path class="cv-out" ${d(i * 0.4)} d="M${132 + i * 4} ${30 - r * 0.7} a${r} ${r} 0 0 1 0 ${r * 1.4}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
      waves += `<path class="cv-out-l" ${d(i * 0.4)} d="M${-132 - i * 4} ${30 - r * 0.7} a${r} ${r} 0 0 0 0 ${r * 1.4}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
    }
    return `${waves}
      <path d="M-96 20 v-30 a96 96 0 0 1 192 0 v30" stroke="${LINE}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M-96 20 v-30 a96 96 0 0 1 192 0 v30" stroke="${O}" stroke-width="2.5" fill="none" opacity=".5"/>
      ${panel(-124, -4, 56, 96, 24)}${panel(68, -4, 56, 96, 24)}
      <rect class="cv-breathe" x="-110" y="20" width="28" height="48" rx="12" fill="${O}" opacity=".35"/>
      <rect class="cv-breathe" x="82" y="20" width="28" height="48" rx="12" fill="${O}" opacity=".35"/>`;
  },

  // ---- mechanical keyboard: keys press down one after another
  keyboard: () => {
    let keys = "";
    const pressed = new Set([3, 9, 14, 20]);
    let k = 0;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 8; col++, k++) {
      const x = -140 + col * 35 + (row === 1 ? 8 : row === 2 ? 16 : 0);
      const y = -44 + row * 34;
      const isP = pressed.has(k);
      keys += `<rect ${isP ? `class="cv-press" ${d([...pressed].indexOf(k) * 0.6)}` : ""} x="${x}" y="${y}" width="28" height="26" rx="5" fill="${isP ? O : SCREEN}" stroke="${isP ? O : LINE}" stroke-width="2" opacity="${isP ? 0.85 : 1}"/>`;
    }
    return `${panel(-170, -70, 340, 150, 18)}${keys}
      <rect x="-90" y="58" width="180" height="12" rx="6" fill="${SCREEN}" stroke="${LINE}" stroke-width="2"/>`;
  },

  // ---- smart home: the Wi-Fi arcs light up inside the house
  smartHome: () => {
    let wifi = "";
    for (let i = 0; i < 3; i++) {
      const r = 20 + i * 18;
      wifi += `<path class="cv-seq" ${d((2 - i) * 0.3)} d="M${-r} ${44 - r * 0.3} a${r} ${r} 0 0 1 ${2 * r} 0" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
    return `<path d="M-130 -20 L0 -138 L130 -20 V130 H-130 Z" fill="${BODY}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-130 -20 L0 -138 L130 -20 V130 H-130 Z" fill="none" stroke="${O}" stroke-width="2.5" opacity=".5" stroke-linejoin="round"/>
      ${wifi}<circle class="cv-breathe" cx="0" cy="62" r="7" fill="${O}"/>
      <rect x="62" y="-104" width="24" height="44" rx="4" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>`;
  },

  // ---- AI chatbot: typing dots pulse in the reply bubble, a spark glints
  aiChat: () => `
    <path d="M-150 -110 h170 a18 18 0 0 1 18 18 v58 a18 18 0 0 1 -18 18 h-130 l-26 22 v-22 h-14 a18 18 0 0 1 -18 -18 v-58 a18 18 0 0 1 18 -18 z" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-128" y="-86" width="120" height="8" rx="4" fill="${DIM}" opacity=".55"/>
    <rect x="-128" y="-68" width="88" height="8" rx="4" fill="${DIM}" opacity=".4"/>
    <path d="M150 -4 h-170 a18 18 0 0 0 -18 18 v58 a18 18 0 0 0 18 18 h130 l26 22 v-22 h14 a18 18 0 0 0 18 -18 v-58 a18 18 0 0 0 -18 -18 z" fill="${BODY}" stroke="${O}" stroke-width="2.6" opacity=".9"/>
    <circle class="cv-seq" ${d(0)} cx="22" cy="43" r="9" fill="${O}"/>
    <circle class="cv-seq" ${d(0.25)} cx="52" cy="43" r="9" fill="${O}"/>
    <circle class="cv-seq" ${d(0.5)} cx="82" cy="43" r="9" fill="${O}"/>
    <path class="cv-pop" d="M128 -132 l7 17 l17 7 l-17 7 l-7 17 l-7 -17 l-17 -7 l17 -7 z" fill="${O}" opacity=".9"/>`,

  // ---- AI for business: a chat bubble beside a bar chart that grows
  aiBusiness: () => {
    let bars = "";
    const hs = [46, 74, 104];
    hs.forEach((h, i) => {
      bars += `<rect class="cv-fillup" ${d(i * 0.3)} x="${34 + i * 40}" y="${110 - h}" width="28" height="${h}" rx="5" fill="${O}" opacity="${(0.55 + i * 0.15).toFixed(2)}"/>`;
    });
    return `<path d="M-160 -120 h150 a18 18 0 0 1 18 18 v54 a18 18 0 0 1 -18 18 h-110 l-24 20 v-20 h-16 a18 18 0 0 1 -18 -18 v-54 a18 18 0 0 1 18 -18 z" fill="${BODY}" stroke="${O}" stroke-width="2.6" opacity=".9"/>
      <circle class="cv-seq" ${d(0)} cx="-118" cy="-75" r="8" fill="${O}"/>
      <circle class="cv-seq" ${d(0.25)} cx="-90" cy="-75" r="8" fill="${O}"/>
      <circle class="cv-seq" ${d(0.5)} cx="-62" cy="-75" r="8" fill="${O}"/>
      ${panel(14, -30, 156, 160, 14)}${bars}
      <path d="M24 112 h136" stroke="${LINE}" stroke-width="3"/>
      <path class="cv-pop" d="M-120 40 l7 17 l17 7 l-17 7 l-7 17 l-7 -17 l-17 -7 l17 -7 z" fill="${O}" opacity=".8"/>`;
  },

  // ---- video doorbell: a ring spreads from the button, the lens glows
  doorbell: () => `
    ${panel(-62, -150, 124, 300, 52)}
    <circle cx="0" cy="-82" r="34" fill="${SCREEN}" stroke="${O}" stroke-width="3"/>
    <circle class="cv-breathe" cx="0" cy="-82" r="14" fill="none" stroke="${O}" stroke-width="2.6"/>
    <circle cx="-6" cy="-88" r="5" fill="${O}" opacity=".85"/>
    <rect x="-26" y="-22" width="52" height="7" rx="3.5" fill="${DIM}" opacity=".5"/>
    <circle class="cv-ring" cx="0" cy="72" r="32" fill="none" stroke="${O}" stroke-width="2.6" opacity="0"/>
    <circle cx="0" cy="72" r="32" fill="none" stroke="${O}" stroke-width="3"/>
    <circle cx="0" cy="72" r="14" fill="${O}" opacity=".85"/>
    <path class="cv-out" ${d(0)} d="M92 -40 a42 42 0 0 1 0 64" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
    <path class="cv-out" ${d(0.4)} d="M112 -56 a62 62 0 0 1 0 96" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".4"/>`,

  // ---- smart thermostat: the temperature arc draws round the dial
  thermostat: () => {
    let ticks = "";
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r1 = 118, r2 = i % 6 === 0 ? 104 : 110;
      ticks += `<path d="M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)} L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}" stroke="${DIM}" stroke-width="2.4" opacity=".45"/>`;
    }
    return `<circle cx="0" cy="0" r="134" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
      <circle cx="0" cy="0" r="134" fill="none" stroke="${O}" stroke-width="2.5" opacity=".5"/>${ticks}
      <path class="cv-draw" pathLength="1" d="M-66 66 A94 94 0 1 1 66 66" stroke="${O}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="60" fill="${SCREEN}" stroke="${O}" stroke-width="2.4" opacity=".7"/>
      <path class="cv-breathe" d="M0 -30 c14 18 18 30 18 40 a18 18 0 0 1 -36 0 c0 -10 6 -24 18 -40 z" fill="${O}" opacity=".85"/>`;
  },

  // ---- screen recording: the red dot blinks, the timeline runs
  screenRecord: () => `
    ${panel(-172, -118, 344, 206, 14)}
    <rect x="-156" y="-102" width="312" height="150" rx="8" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
    <circle class="cv-blink" cx="-124" cy="-72" r="12" fill="${O}"/>
    <rect x="-100" y="-78" width="70" height="12" rx="6" fill="${DIM}" opacity=".5"/>
    <rect x="-128" y="18" width="256" height="8" rx="4" fill="${LINE}"/>
    <rect class="cv-progress" x="-128" y="18" width="256" height="8" rx="4" fill="${O}" opacity=".85"/>
    <rect x="-28" y="88" width="56" height="38" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-80" y="122" width="160" height="16" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>`,

  // ---- screenshot: a selection frame sits on screen, the flash fires
  screenshot: () => `
    ${panel(-172, -118, 344, 206, 14)}
    <rect x="-156" y="-102" width="312" height="150" rx="8" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".55"/>
    <rect x="-130" y="-80" width="120" height="8" rx="4" fill="${DIM}" opacity=".45"/>
    <rect x="-130" y="-62" width="90" height="8" rx="4" fill="${DIM}" opacity=".35"/>
    <g class="cv-breathe" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M-20 -50 v-22 h22"/><path d="M106 -72 h22 v22"/><path d="M-20 4 v22 h22"/><path d="M128 4 v22 h-22"/>
    </g>
    <rect class="cv-flash" x="-156" y="-102" width="312" height="150" rx="8" fill="${INK}" opacity="0"/>
    <rect x="-28" y="88" width="56" height="38" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-80" y="122" width="160" height="16" rx="8" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>`,

  // ---- dual monitors: a window glides from the left screen to the right
  dualMonitors: () => `
    ${panel(-188, -100, 180, 128, 12)}${panel(8, -100, 180, 128, 12)}
    <rect x="-176" y="-88" width="156" height="104" rx="6" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
    <rect x="20" y="-88" width="156" height="104" rx="6" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".5"/>
    <g class="cv-glide"><rect x="-136" y="-64" width="76" height="52" rx="5" fill="${BODY}" stroke="${O}" stroke-width="2.6"/>
    <rect x="-136" y="-64" width="76" height="12" rx="5" fill="${O}" opacity=".7"/></g>
    <rect x="-112" y="28" width="28" height="44" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="84" y="28" width="28" height="44" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <rect x="-180" y="70" width="360" height="14" rx="7" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>`,

  // ---- data transfer: packets travel from the old phone to the new one
  phoneTransfer: () => {
    let packets = "";
    for (let i = 0; i < 3; i++) packets += `<rect class="cv-send" ${d(i * 0.6)} x="-14" y="${-24 + i * 18}" width="28" height="10" rx="5" fill="${O}" opacity=".85"/>`;
    return `${panel(-176, -120, 104, 230, 20)}
      <rect x="-164" y="-104" width="80" height="196" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".45"/>
      ${panel(72, -120, 104, 230, 20)}
      <rect x="84" y="-104" width="80" height="196" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2" opacity=".6"/>
      ${packets}
      <rect x="-150" y="-70" width="50" height="7" rx="3.5" fill="${DIM}" opacity=".5"/>
      <rect class="cv-fillup" x="98" y="20" width="52" height="56" rx="6" fill="${O}" opacity=".45"/>`;
  },

  // ---- wireless mouse: the scroll wheel rolls, click waves pulse
  mouse: () => `
    <path class="cv-out-l" ${d(0)} d="M-104 -96 a40 40 0 0 0 -22 34" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
    <path class="cv-out-l" ${d(0.4)} d="M-118 -118 a64 64 0 0 0 -34 54" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/>
    <path d="M-84 -60 a84 84 0 0 1 168 0 v84 a84 84 0 0 1 -168 0 z" fill="${BODY}" stroke="${LINE}" stroke-width="3"/>
    <path d="M-84 -60 a84 84 0 0 1 168 0 v84 a84 84 0 0 1 -168 0 z" fill="none" stroke="${O}" stroke-width="2.5" opacity=".5"/>
    <path d="M0 -144 v86 M-84 -58 h168" stroke="${LINE}" stroke-width="3"/>
    <rect x="-10" y="-124" width="20" height="40" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2.6"/>
    <rect class="cv-scroll" x="-4" y="-116" width="8" height="12" rx="4" fill="${O}"/>
    <circle class="cv-breathe" cx="0" cy="66" r="8" fill="${O}" opacity=".6"/>`,

  // ---- air cooler: cool air blows out to the left
  airCooler: () => {
    let air = "", slats = "";
    for (let i = 0; i < 3; i++) air += `<path class="cv-out-l" ${d(i * 0.4)} d="M-96 ${-70 + i * 40} c-20 -10 -40 10 -60 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${(0.65 - i * 0.12).toFixed(2)}"/>`;
    for (let i = 0; i < 6; i++) slats += `<rect x="-62" y="${-112 + i * 18}" width="124" height="7" rx="3.5" fill="${DIM}" opacity=".4"/>`;
    return `${air}${panel(-82, -140, 164, 276, 22)}${slats}
      <rect x="-62" y="12" width="124" height="70" rx="10" fill="${SCREEN}" stroke="${O}" stroke-width="2.4" opacity=".7"/>
      <path class="cv-fillup" d="M-56 50 h112 v26 h-112 z" fill="${O}" opacity=".45"/>
      <circle class="cv-breathe" cx="0" cy="110" r="8" fill="${O}" opacity=".85"/>`;
  },
};

// ---------------------------------------------------------------------------
// one entry per published post

const BUY = "BUYING GUIDE / 2026";
const HOW = "HOW-TO GUIDE / 2026";
const AI = "AI GUIDE / 2026";

export const COVER_SPECS: Record<string, Spec> = {
  "best-water-purifier-for-home": { motif: "waterPurifier", l1: "Best Water Purifier", l2: "for", acc: "Home", photo: true },
  "best-washing-machine": { motif: "waterPurifier", l1: "Best Washing Machine", l2: "in", acc: "India", photo: true },
  "best-laptop-under-40000": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹40,000", photo: true },
  "best-trimmer-for-men": { motif: "smartHome", l1: "Best Trimmer", l2: "for", acc: "Men", photo: true },
  "best-induction-cooktop": { motif: "roomHeater", l1: "Best Induction Cooktop", l2: "in", acc: "India", photo: true },
  "best-mixer-grinder": { motif: "airFryer", l1: "Best Mixer Grinder", l2: "in", acc: "India", photo: true },
  "best-inverter-for-home": { motif: "powerBank", l1: "Best Inverter", l2: "for", acc: "Home", photo: true },
  "best-laptop-under-60000": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹60,000", photo: true },
  "best-vacuum-cleaner-for-home": { motif: "smartHome", l1: "Best Vacuum Cleaner", l2: "for", acc: "Home", photo: true },
  "best-microwave-oven": { motif: "airFryer", l1: "Best Microwave Oven", l2: "in", acc: "India", photo: true },
  "best-phone-under-20000": { motif: "phone", l1: "Best Phone", l2: "Under", acc: "₹20,000", photo: true },
  "best-earbuds-under-3000": { motif: "earbuds", l1: "Best Earbuds", l2: "Under", acc: "₹3,000", photo: true },
  "laptop-keyboard-not-working": { motif: "keyboard", l1: "Laptop Keyboard", l2: "", acc: "Not Working?", eyebrow: HOW, photo: true },
  "best-chimney-for-kitchen": { motif: "airPurifier", l1: "Best Chimney", l2: "for", acc: "Kitchen", photo: true },
  "best-hair-straightener": { motif: "smartHome", l1: "Best Hair Straightener", l2: "in", acc: "India", photo: true },
  "best-printer-for-home": { motif: "screenshot", l1: "Best Printer", l2: "for", acc: "Home", photo: true },
  "best-hair-dryer": { motif: "airCooler", l1: "Best Hair Dryer", l2: "in", acc: "India", photo: true },
  "best-tablet-for-students": { motif: "tablet", l1: "Best Tablet", l2: "for", acc: "Students", photo: true },
  "best-gaming-chair-under-5000": { motif: "gamingMonitor", l1: "Best Gaming Chair", l2: "Under", acc: "₹5,000", photo: true },
  "best-dash-cam-for-car": { motif: "cctv", l1: "Best Dash Cam", l2: "for", acc: "Car", photo: true },
  "how-to-use-laptop-as-monitor": { motif: "dualMonitors", l1: "Use a Laptop", l2: "as a", acc: "Monitor", eyebrow: HOW, photo: true },
  "how-to-check-laptop-battery-health": { motif: "chipLaptop", l1: "Check Laptop", l2: "", acc: "Battery Health", eyebrow: HOW, photo: true },
  "how-to-reset-laptop": { motif: "chipLaptop", l1: "How to", l2: "", acc: "Reset a Laptop", eyebrow: HOW, photo: true },
  "how-to-connect-phone-to-tv": { motif: "cast", l1: "Connect Your Phone", l2: "to a", acc: "TV", eyebrow: HOW, photo: true },
  "best-laptop-under-30000": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹30,000", photo: true },
  "best-inverter-battery": { motif: "powerBank", l1: "Best Inverter", l2: "", acc: "Battery", photo: true },
  "best-samsung-phone-under-20000": { motif: "phone", l1: "Best Samsung Phone", l2: "Under", acc: "₹20,000", photo: true },
  "how-to-create-a-website": { motif: "chipLaptop", l1: "How to Create", l2: "", acc: "a Website", eyebrow: HOW, photo: true },
  "how-to-start-a-blog": { motif: "chipLaptop", l1: "How to Start", l2: "", acc: "a Blog", eyebrow: HOW, photo: true },
  "nordvpn-for-pc": { motif: "chipLaptop", l1: "NordVPN", l2: "", acc: "for PC", eyebrow: HOW, photo: true },
  "hostinger-plans-india": { motif: "chipLaptop", l1: "Hostinger Plans", l2: "", acc: "in India", eyebrow: "SOFTWARE GUIDE / 2026", photo: true },
  "best-website-builder": { motif: "chipLaptop", l1: "Best Website", l2: "", acc: "Builder", eyebrow: "SOFTWARE GUIDE / 2026", photo: true },
  "nordvpn-price-india": { motif: "chipLaptop", l1: "NordVPN Price", l2: "", acc: "in India", eyebrow: "SOFTWARE GUIDE / 2026", photo: true },
  "best-laptop-for-coding": { motif: "studyLaptop", l1: "Best Laptop", l2: "for", acc: "Coding", photo: true },
  "best-gaming-laptop-under-1-lakh": { motif: "gamingLaptop", l1: "Best Gaming Laptop", l2: "Under", acc: "₹1 Lakh", photo: true },
  "best-laptop-for-video-editing": { motif: "chipLaptop", l1: "Best Laptop", l2: "for", acc: "Video Editing", photo: true },
  "best-laptop-under-1-lakh": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹1 Lakh", photo: true },
  "best-tablet-under-30000": { motif: "tablet", l1: "Best Tablet", l2: "Under", acc: "₹30,000", photo: true },
  "best-treadmill-for-home": { motif: "fitnessBand", l1: "Best Treadmill", l2: "for", acc: "Home", photo: true },
  "best-dishwasher": { motif: "waterPurifier", l1: "Best", l2: "", acc: "Dishwasher", photo: true },
  "best-laptop-under-70000": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹70,000", photo: true },
  "best-monitor-under-10000": { motif: "gamingMonitor", l1: "Best Monitor", l2: "Under", acc: "₹10,000", photo: true },
  "best-smartwatch-for-women": { motif: "smartwatch", l1: "Best Smartwatch", l2: "for", acc: "Women", photo: true },
  "best-sewing-machine": { motif: "smartHome", l1: "Best Sewing", l2: "", acc: "Machine", photo: true },
  "best-soundbar": { motif: "speaker", l1: "Best", l2: "", acc: "Soundbar", photo: true },
  "best-electric-toothbrush": { motif: "smartHome", l1: "Best Electric", l2: "", acc: "Toothbrush", photo: true },
  "best-antivirus-for-pc": { motif: "chipLaptop", l1: "Best Antivirus", l2: "", acc: "for PC", eyebrow: "SOFTWARE GUIDE / 2026", photo: true },
  "best-robot-vacuum-cleaner": { motif: "smartHome", l1: "Best Robot Vacuum", l2: "", acc: "Cleaner", photo: true },
  "best-exercise-cycle-for-home": { motif: "fitnessBand", l1: "Best Exercise Cycle", l2: "for", acc: "Home", photo: true },
  "best-massage-gun": { motif: "fitnessBand", l1: "Best Massage Gun", l2: "in", acc: "India", photo: true },
  "best-earbuds-under-5000": { motif: "earbuds", l1: "Best Earbuds", l2: "Under", acc: "₹5,000", photo: true },
  "best-tyre-inflator-for-car": { motif: "smartHome", l1: "Best Tyre Inflator", l2: "for", acc: "Car", photo: true },
  "best-oil-heater-for-room": { motif: "roomHeater", l1: "Best Oil Heater", l2: "for", acc: "Room", photo: true },
  "best-immersion-rod": { motif: "geyser", l1: "Best Immersion", l2: "", acc: "Rod", photo: true },
  "best-electric-kettle": { motif: "airFryer", l1: "Best Electric", l2: "", acc: "Kettle", photo: true },
  "best-refurbished-iphone": { motif: "phone", l1: "Best Refurbished", l2: "", acc: "iPhone", photo: true },
  "best-instant-camera": { motif: "cctv", l1: "Best Instant", l2: "", acc: "Camera", photo: true },
  "best-earbuds-under-1000": { motif: "earbuds", l1: "Best Earbuds", l2: "Under", acc: "₹1,000", photo: true },
  "best-laptop-bag": { motif: "studyLaptop", l1: "Best Laptop", l2: "", acc: "Bag", photo: true },
  "best-car-vacuum-cleaner": { motif: "smartHome", l1: "Best Car", l2: "", acc: "Vacuum Cleaner", photo: true },
  "best-ergonomic-office-chair": { motif: "gamingMonitor", l1: "Best Ergonomic", l2: "", acc: "Office Chair", photo: true },
  "best-weighing-machine": { motif: "fitnessBand", l1: "Best Weighing", l2: "", acc: "Machine", photo: true },
  "best-steam-iron": { motif: "roomHeater", l1: "Best Steam", l2: "", acc: "Iron", photo: true },
  "best-lenovo-laptop": { motif: "chipLaptop", l1: "Best Lenovo", l2: "", acc: "Laptop", photo: true },
  "best-helmet-for-bike": { motif: "smartHome", l1: "Best Helmet", l2: "for", acc: "Bike", photo: true },
  "best-gas-stove": { motif: "roomHeater", l1: "Best Gas", l2: "", acc: "Stove", photo: true },
  "best-wifi-router-for-home": { motif: "smartHome", l1: "Best Wi-Fi Router", l2: "for", acc: "Home", photo: true },
  "best-home-theatre-system": { motif: "speaker", l1: "Best Home", l2: "", acc: "Theatre System", photo: true },
  "best-laptop-under-50000": { motif: "chipLaptop", l1: "Best Laptop", l2: "Under", acc: "₹50,000", photo: true },
  "best-smart-tv-under-30000": { motif: "smartTv", l1: "Best Smart TV", l2: "Under", acc: "₹30,000", photo: true },
  "best-room-heater": { motif: "roomHeater", l1: "Best Room Heater", l2: "in", acc: "India", photo: true },
  "best-geyser-for-home": { motif: "geyser", l1: "Best Geyser", l2: "for", acc: "Home", photo: true },
  "best-cctv-camera-for-home": { motif: "cctv", l1: "Best CCTV Camera", l2: "for", acc: "Home", photo: true },
  "best-projector-for-home": { motif: "projector", l1: "Best Projector", l2: "for", acc: "Home", photo: true },
  "best-tablet-under-20000": { motif: "tablet", l1: "Best Tablet", l2: "Under", acc: "₹20,000", photo: true },
  "best-power-bank": { motif: "powerBank", l1: "Best Power Bank", l2: "in", acc: "India", photo: true },
  "best-smartwatch-under-5000": { motif: "smartwatch", l1: "Best Smartwatch", l2: "Under", acc: "₹5,000", photo: true },
  "best-earbuds-under-2000": { motif: "earbuds", l1: "Best Earbuds", l2: "Under", acc: "₹2,000", photo: true },
  "best-air-fryer": { motif: "airFryer", l1: "Best Air Fryer", l2: "in", acc: "India", photo: true },
  "best-air-purifier-for-home": { motif: "airPurifier", l1: "Best Air Purifier", l2: "for", acc: "Home", photo: true },
  "best-fitness-band": { motif: "fitnessBand", l1: "Best Fitness Band", l2: "in", acc: "India", photo: true },
  "best-gaming-monitor": { motif: "gamingMonitor", l1: "Best Gaming Monitor", l2: "in", acc: "India", photo: true },
  "best-gaming-laptops": { motif: "gamingLaptop", l1: "Best Gaming Laptops", l2: "in", acc: "2026", photo: true },
  "best-air-cooler-india": { motif: "airCooler", l1: "Best Air Cooler", l2: "in", acc: "India", photo: true },
  "best-wireless-mouse": { motif: "mouse", l1: "Best Wireless", l2: "", acc: "Mouse", photo: true },
  "best-laptops-for-students-india-2026": { motif: "studyLaptop", l1: "Best Laptops", l2: "for", acc: "Students", photo: true },
  "best-phones-under-15000-india": { motif: "phone", l1: "Best Phones", l2: "Under", acc: "₹15,000", photo: true },
  "best-budget-phones": { motif: "phone", l1: "Best Budget", l2: "", acc: "Phones", photo: true },
  "best-foldable-phones": { motif: "foldable", l1: "Best Foldable", l2: "", acc: "Phones", photo: true },
  "best-budget-smartwatches": { motif: "smartwatch", l1: "Best Budget", l2: "", acc: "Smartwatches", photo: true },
  "best-portable-bluetooth-speakers": { motif: "speaker", l1: "Best Bluetooth", l2: "", acc: "Speakers", photo: true },
  "best-headphones": { motif: "headphones", l1: "Best Headphones", l2: "in", acc: "2026", photo: true },
  "best-over-ear-wireless-headphones": { motif: "headphones", l1: "Best Over-Ear", l2: "", acc: "Headphones", photo: true },
  "best-mechanical-keyboards-for-typing": { motif: "keyboard", l1: "Best Mechanical", l2: "", acc: "Keyboards", photo: true },
  "best-smart-home-devices-for-beginners": { motif: "smartHome", l1: "Best Smart Home", l2: "for", acc: "Beginners", photo: true },
  "best-video-doorbell-cameras": { motif: "doorbell", l1: "Best Video", l2: "", acc: "Doorbells", photo: true },
  "best-smart-thermostats": { motif: "thermostat", l1: "Best Smart", l2: "", acc: "Thermostats", photo: true },
  "best-ai-chatbots": { motif: "aiChat", l1: "Best AI", l2: "", acc: "Chatbots", eyebrow: AI, photo: true },
  "best-ai-chatbots-for-business": { motif: "aiBusiness", l1: "Best AI Chatbots", l2: "for", acc: "Business", eyebrow: AI, photo: true },
  "how-to-cast-laptop-to-tv": { motif: "cast", l1: "Cast Your Laptop", l2: "to a", acc: "TV", eyebrow: HOW, photo: true },
  "how-to-screen-record-on-mac": { motif: "screenRecord", l1: "Screen Record", l2: "on", acc: "Mac", eyebrow: HOW, photo: true },
  "how-to-screen-record-on-windows": { motif: "screenRecord", l1: "Screen Record", l2: "on", acc: "Windows", eyebrow: HOW, photo: true },
  "how-to-take-a-screenshot-on-windows": { motif: "screenshot", l1: "Take a Screenshot", l2: "on", acc: "Windows", eyebrow: HOW, photo: true },
  "how-to-set-up-dual-monitors": { motif: "dualMonitors", l1: "Set Up Dual", l2: "", acc: "Monitors", eyebrow: HOW, photo: true },
  "how-to-transfer-data-to-a-new-phone": { motif: "phoneTransfer", l1: "Transfer Data", l2: "to a New", acc: "Phone", eyebrow: HOW, photo: true },
};

// ---------------------------------------------------------------------------
// shared defs: one copy per page, referenced by every cover

function starPaths(seed: number) {
  const r = rng(seed);
  let dim = "", bright = "", orange = "";
  for (let i = 0; i < 60; i++) {
    const x = Math.round(r() * 1200), y = Math.round(r() * 630);
    const rad = r() < 0.18 ? 1.5 : 0.9;
    const isOrange = r() < 0.15, op = r();
    const dot = `M${x - rad} ${y}a${rad} ${rad} 0 1 0 ${2 * rad} 0a${rad} ${rad} 0 1 0 ${-2 * rad} 0`;
    if (isOrange) orange += dot; else if (op > 0.55) bright += dot; else dim += dot;
  }
  return `<path d="${dim}" fill="${INK}" opacity=".16"/><path d="${bright}" fill="${INK}" opacity=".3"/><path d="${orange}" fill="${O}" opacity=".26"/>`;
}

const STAR_VARIANTS = 3;

/**
 * Render once per page, before any cover. Holds the glow gradients, three
 * starfields and three ready-made backgrounds (second glow plus stars) that
 * every cover references with <use>, so each cover carries a
 * few hundred bytes of background instead of a few kilobytes.
 *
 * Not display:none: gradients inside a display:none SVG fail to paint in
 * Chrome and Firefox.
 */
export function coverSprite() {
  let symbols = "";
  for (let v = 0; v < STAR_VARIANTS; v++) {
    symbols += `<symbol id="tt-stars-${v}" viewBox="0 0 1200 630">${starPaths(0x51a7 + v * 977)}</symbol>`;
    symbols += `<symbol id="tt-bg-${v}" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="url(#tt-glow-b)"/><use href="#tt-stars-${v}" width="1200" height="630"/></symbol>`;
  }
  return `<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
    <radialGradient id="tt-glow-a" cx="78%" cy="18%" r="68%"><stop offset="0%" stop-color="${O}" stop-opacity=".2"/><stop offset="100%" stop-color="${O}" stop-opacity="0"/></radialGradient>
    <radialGradient id="tt-glow-b" cx="10%" cy="95%" r="60%"><stop offset="0%" stop-color="${O}" stop-opacity=".08"/><stop offset="100%" stop-color="${O}" stop-opacity="0"/></radialGradient>
    <radialGradient id="tt-glow-c" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="${O}" stop-opacity=".16"/><stop offset="100%" stop-color="${O}" stop-opacity="0"/></radialGradient>
    ${symbols}</defs></svg>`;
}

// ---------------------------------------------------------------------------
// the cover

const CORNERS =
  `<g class="tt-corners" stroke="${O}" stroke-width="3.5" fill="none" opacity=".85">` +
  `<path pathLength="1" d="M52 104 v-44 h44"/><path pathLength="1" d="M1104 60 h44 v44"/>` +
  `<path pathLength="1" d="M52 526 v44 h44"/><path pathLength="1" d="M1148 526 v44 h-44"/></g>`;

function twinkles(seed: number) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < 5; i++) {
    const x = Math.round(r() * 1200), y = Math.round(r() * 630);
    out += `<circle class="cv-tw" ${d(r() * 3)} cx="${x}" cy="${y}" r="${r() < 0.3 ? 2 : 1.4}" fill="${r() < 0.25 ? O : INK}" opacity=".3"/>`;
  }
  return out;
}

/** True when the post shows animated art (false for photo covers and posts with no spec). */
export function hasCover(slug: string) {
  return slug in COVER_SPECS && !COVER_SPECS[slug].photo;
}

/**
 * Inline SVG markup for a post's animated cover, or null when the post has no
 * spec or uses a photo cover (the caller then falls back to Post.coverImage).
 *
 * `full` is the standard card and post-header cover. `compact` is for small
 * list thumbnails: no title text (unreadable at that size) and a larger motif.
 */
export function coverSvg(slug: string, title: string, variant: Variant = "full"): string | null {
  const spec = COVER_SPECS[slug];
  if (!spec || spec.photo) return null;
  const seed = hash(slug);
  const stars = `<use href="#tt-stars-${seed % STAR_VARIANTS}" width="1200" height="630"/>`;
  const label = esc(title);
  const art = MOTIFS[spec.motif]();

  if (variant === "compact") {
    return `<svg class="tt-cover" viewBox="0 0 1200 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
      `<rect width="1200" height="630" fill="url(#tt-glow-c)"/>${stars}` +
      `<g transform="translate(600 318) scale(1.32)">${art}</g></svg>`;
  }

  const line2 = spec.l2
    ? `${esc(spec.l2)}<tspan dx="16" class="tt-acc">${esc(spec.acc)}</tspan>`
    : `<tspan class="tt-acc">${esc(spec.acc)}</tspan>`;
  return `<svg class="tt-cover" viewBox="0 0 1200 630" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" focusable="false">` +
    `<rect class="cv-glow" width="1200" height="630" fill="url(#tt-glow-a)"/>` +
    `<use href="#tt-bg-${seed % STAR_VARIANTS}" width="1200" height="630"/>${twinkles(seed)}` +
    `<g transform="translate(905 320) scale(0.92)">${art}</g>` +
    `<text class="tt-eyebrow" x="80" y="150">${esc(spec.eyebrow ?? BUY)}</text>` +
    `<text class="tt-title" x="78" y="250">${esc(spec.l1)}</text>` +
    `<text class="tt-title" x="78" y="330">${line2}</text>` +
    `<rect x="80" y="380" width="86" height="4" fill="${O}"/>` +
    `<text class="tt-site" x="80" y="436">toptechs.space</text>` +
    `${CORNERS}<rect x="0" y="626" width="1200" height="4" fill="${O}" opacity=".6"/></svg>`;
}
