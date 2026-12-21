// Deep keyword research via Google Ads Keyword Planner (READ-ONLY).
//
//   npm run deep-keywords
//
// Runs many seed clusters (India + US) through generateKeywordIdeas, merges +
// dedupes, filters overlap vs existing posts + noise, estimates ORGANIC ranking
// difficulty, GROUPS keyword variants into distinct topics (synonym folding),
// buckets into Low / Medium / High, writes research/deep-opportunity.json.
//
// STRICT: keyword research only. No account mutations (see src/lib/googleads.ts).
//
// Difficulty note: Keyword Planner "competition" is ADVERTISER competition (ad
// bidding), NOT organic ranking difficulty. `difficulty` here is an ESTIMATE:
//   0.40*volume + 0.30*specificity(long-tail) + 0.20*advComp + 0.10*brand.
// Directional only — long-tail + Low is where a newer site wins.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { generateKeywordIdeas, GEO, type KeywordIdea } from "../src/lib/googleads";

for (const file of [process.env.GOOGLE_ADS_ENV_PATH, ".env.local", ".env"].filter(Boolean) as string[]) {
  const full = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
  if (!existsSync(full)) continue;
  for (const raw of readFileSync(full, "utf8").split(/\r?\n/)) {
    const line = raw.replace(/^﻿/, "");
    if (line.trim().startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

type Cluster = { theme: string; geo: keyof typeof GEO; seeds: string[] };
const CLUSTERS: Cluster[] = [
  // ---- AI tools (we only have chatbots; everything else is open) ----
  { theme: "AI creation (US)", geo: "us", seeds: ["best ai image generator", "ai video generator", "ai voice generator", "ai music generator"] },
  { theme: "AI productivity (US)", geo: "us", seeds: ["ai note taking app", "ai meeting assistant", "ai transcription software", "ai presentation maker"] },
  { theme: "AI for work (US)", geo: "us", seeds: ["ai coding assistant", "ai writing assistant", "ai photo editor", "ai pdf tool"] },

  // ---- PC & peripherals (only keyboards covered) ----
  { theme: "Monitors & displays (US)", geo: "us", seeds: ["best monitor for work", "best gaming monitor", "portable monitor", "best monitor for macbook"] },
  { theme: "Desk peripherals (US)", geo: "us", seeds: ["best webcam", "best wireless mouse", "best usb c hub", "best desk microphone"] },
  { theme: "Storage & power (US)", geo: "us", seeds: ["best external ssd", "best portable charger", "best usb c cable", "best surge protector"] },

  // ---- Audio (over-ear + speakers covered; earbuds/soundbars are open) ----
  { theme: "Earbuds & soundbars (US)", geo: "us", seeds: ["best wireless earbuds", "best soundbar", "best earbuds for running", "best noise cancelling earbuds"] },

  // ---- Home tech (doorbell + thermostat covered) ----
  { theme: "Home tech (US)", geo: "us", seeds: ["best robot vacuum", "best air purifier", "best security camera", "best mesh wifi router"] },
  { theme: "TV & streaming (US)", geo: "us", seeds: ["best streaming device", "best projector", "best tv under 500", "best streaming service"] },

  // ---- Software & security (entirely uncovered) ----
  { theme: "Software & security (US)", geo: "us", seeds: ["best vpn", "best antivirus", "best password manager", "best cloud storage"] },

  // ---- Wearables (only budget smartwatches covered) ----
  { theme: "Wearables (US)", geo: "us", seeds: ["best fitness tracker", "smart ring", "best sleep tracker", "best running watch"] },

  // ---- Gaming ----
  { theme: "Gaming gear (US)", geo: "us", seeds: ["best gaming handheld", "best gaming headset", "best controller for pc", "best gaming chair"] },

  // ---- India price tiers we haven't written ----
  { theme: "Phones (India, mid)", geo: "india", seeds: ["best phone under 20000", "best phone under 30000", "best camera phone under 25000", "best 5g phone under 25000"] },
  { theme: "Laptops (India, value)", geo: "india", seeds: ["best laptop under 40000", "best laptop under 50000", "best laptop under 60000", "best laptop for office work"] },
  { theme: "Home & audio (India)", geo: "india", seeds: ["best smart tv under 30000", "best air cooler", "best wifi router for home", "best earbuds under 2000"] },

  // ---- How-to (screen capture covered; everything else open) ----
  { theme: "How-to phone (India)", geo: "india", seeds: ["how to transfer data to new phone", "how to increase phone storage", "how to block spam calls", "how to improve phone battery life"] },
  { theme: "How-to PC (US)", geo: "us", seeds: ["how to speed up your computer", "how to remove background from image", "how to split screen on windows", "how to free up disk space"] },
  { theme: "How-to connectivity (US)", geo: "us", seeds: ["how to fix wifi", "how to connect airpods to windows", "how to transfer files between phone and pc", "how to set up dual monitors"] },
];

// ---- overlap filter vs existing published posts ----------------------------
const EXISTING_POSTS = [
  "Best Laptops for Students in India 2026",
  "How to Cast Your Laptop to a TV Wireless HDMI",
  "Best Phones Under 15000 India gaming 5g",
  "Best Gaming Laptops RTX 50-Series",
  "Best Budget Smartwatches Under 100",
  "Best Budget Bluetooth Speakers portable",
  "Best Budget Over-Ear Wireless Headphones noise cancelling",
  "Best Budget Mechanical Keyboards for Typing",
  "Best Smart Home Devices for Beginners starter kit",
  "Best AI Chatbots ChatGPT alternatives",
  "Best AI Chatbot Platforms for Business",
  "Best Video Doorbell Cameras",
  "Best Smart Thermostats",
  "Best Foldable Phones folds flips",
  "Best Headphones Over-Ear",
  "Best Budget Phones cheap phones",
  "How to Screen Record on Mac with audio",
  "How to Screen Record on Windows with audio",
  "How to Take a Screenshot on Windows",
];
const STOP = new Set(["best","the","for","in","and","to","a","of","2026","2025","top","picks","under","with","your","how","on","every","budget","guide","do","i","you","does","is","are","what","which","good","free","my","me"]);
const NUMWORD: Record<string,string> = { one:"1", two:"2", three:"3", four:"4", five:"5" };
function toks(s: string): string[] {
  return s.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/)
    .map((w) => NUMWORD[w] || w).map((w) => w.replace(/s$/, ""))
    .filter((w) => w && !STOP.has(w) && w.length > 1);
}
const POST_SIGS = EXISTING_POSTS.map((p) => new Set(toks(p)));
function overlapsExisting(keyword: string): boolean {
  const kt = new Set(toks(keyword));
  if (kt.size === 0) return false;
  for (const sig of POST_SIGS) { let h = 0; for (const t of kt) if (sig.has(t)) h++; if (h >= 2 && h / kt.size >= 0.6) return true; }
  return false;
}

const BLOCK = /(resume|\bcv\b|curriculum vitae|cover letter|\bjob\b|jobs|salary|interview|hiring|career|linkedin)/i;
const NOISE = /(deal|deals|offer|offers|coupon|price|prices|amazon|flipkart|near me|second hand|used |refurbished|olx|quikr|buy online|lowest price|\bemi\b|sale\b|login|sign in|download apk|mod apk)/i;
const BRANDS = ["chatgpt","openai","gemini","copilot","lastpass","1password","nordvpn","expressvpn","dropbox","icloud","google","dashlane","bitwarden","norton","mcafee","canva","notion","grammarly","midjourney","dalle","perplexity","claude","roomba","irobot","dyson","logitech","surfshark","proton","synthesia","anker","pixlr"];
function isBrandy(k: string) { const w = k.toLowerCase(); return BRANDS.some((b) => w.includes(b)); }

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
function difficulty(k: KeywordIdea): number {
  const words = toks(k.keyword).length || 1;
  const volComp = clamp((Math.log10(Math.max(k.avgMonthlySearches, 100)) - 2.3) / (6 - 2.3), 0, 1);
  const spec = clamp((5 - words) / 4, 0, 1);
  const advComp = clamp(k.competitionIndex / 100, 0, 1);
  const d = 0.40 * volComp + 0.30 * spec + 0.20 * advComp + 0.10 * (isBrandy(k.keyword) ? 1 : 0);
  return Math.round(d * 100);
}
const bucketOf = (d: number) => (d <= 33 ? "LOW" : d <= 63 ? "MEDIUM" : "HIGH");
function value(k: KeywordIdea): number {
  const winnable = k.competition === "HIGH" ? 0.6 : k.competition === "MEDIUM" ? 0.85 : 1;
  return Math.round(k.avgMonthlySearches * winnable * (1 + Math.min(k.highBid, 30) / 30));
}

// ---- concept grouping: fold keyword variants into ONE distinct topic --------
const AMOUNT = (s: string) => (s.match(/\b(\d{4,6})\b/) || [])[1];
const CONCEPTS: Array<[RegExp, (kw: string) => string]> = [
  // --- AI ---
  [/ai.*(video (generator|maker|creator))|video.*ai generator|ai ?videogenerator/, () => "Best AI video generators"],
  [/ai.*(image|art) generator|text to image|ai art generator/, () => "Best AI image generators (text-to-image)"],
  [/ai.*(photo|image).*edit|(photo|image).*edit.*ai|ai photoshop/, () => "Best AI photo editors"],
  [/ai.*(voice|speech)|text to speech|voice (generator|cloning)/, () => "Best AI voice generators"],
  [/ai.*music|music generator/, () => "Best AI music generators"],
  [/ai.*(note|meeting)|note (taking|taker).*ai|meeting (assistant|notetaker)/, () => "Best AI note-taking & meeting apps"],
  [/ai.*transcri|transcription (software|service|app)/, () => "Best AI transcription tools"],
  [/ai.*(presentation|slide|deck)|presentation maker/, () => "Best AI presentation makers"],
  [/(coding|code|programming) assistant|ai.*(coding|developer|programmer)/, () => "Best AI coding assistants"],
  [/ai.*writ|writing (assistant|tool|software)/, () => "Best AI writing tools"],
  [/ai.*pdf|pdf.*ai|chat with pdf/, () => "Best AI PDF tools"],

  // --- displays & desk ---
  [/portable monitor/, () => "Best portable monitors"],
  [/gaming monitor|monitor for gaming/, () => "Best gaming monitors"],
  [/monitor for (work|office|home office|programming|macbook|laptop)|best monitor|computer monitor|4k monitor|ultrawide/, () => "Best monitors for work"],
  [/webcam/, () => "Best webcams"],
  [/ergonomic mouse|vertical mouse/, () => "Best ergonomic mice"],
  [/(wireless|bluetooth|computer|gaming) mouse|best mouse/, () => "Best wireless mice"],
  [/usb ?c hub|docking station|usb hub/, () => "Best USB-C hubs & docks"],
  [/microphone|\bmic\b for/, () => "Best desk microphones"],
  [/(standing|stand up) desk/, () => "Best standing desks"],

  // --- storage & power ---
  [/external (ssd|hard drive|drive)|portable ssd/, () => "Best external SSDs"],
  [/(portable charger|power bank)/, (kw) => /india|rs\b/.test(kw) ? "Best power banks (India)" : "Best portable chargers"],
  [/usb ?c cable|charging cable|lightning cable/, () => "Best USB-C cables"],
  [/surge protector|power strip/, () => "Best surge protectors"],

  // --- audio ---
  [/soundbar/, () => "Best soundbars"],
  [/(earbud|earphone|in.?ear|tws|neckband|airpod)/, (kw) => /india|under \d{3,4}\b/.test(kw) ? "Best earbuds under Rs 2,000 (India)" : /run|workout|gym|sport/.test(kw) ? "Best earbuds for running" : /noise cancel|anc/.test(kw) ? "Best noise-cancelling earbuds" : "Best wireless earbuds"],

  // --- home ---
  [/(robot|robotic|autonomous|automatic|roomba).*(vacuum|hoover|cleaner)/, () => "Best robot vacuums"],
  [/air purifier|air (cleaner|cleaning)/, (kw) => /india/.test(kw) ? "Best air purifiers (India)" : "Best air purifiers"],
  [/air cooler|desert cooler/, () => "Best air coolers (India)"],
  [/(security|surveillance) camera|\bcctv\b|indoor camera|outdoor camera/, () => "Best home security cameras"],
  [/mesh (wifi|wi-fi|router)|wifi (router|extender)|wi-fi router|\brouter\b/, (kw) => /india/.test(kw) ? "Best WiFi routers (India)" : "Best mesh WiFi systems"],

  // --- TV & streaming ---
  [/(streaming (device|stick|box))|fire ?stick|roku|chromecast|apple tv/, () => "Best streaming devices"],
  [/projector/, () => "Best projectors"],
  [/smart tv|\btv under\b|best tv\b|\b(4k|oled|qled) tv/, (kw) => /india|30000/.test(kw) ? "Best smart TVs under Rs 30,000 (India)" : "Best TVs under $500"],
  [/streaming service|\bnetflix\b/, () => "Best streaming services"],

  // --- software & security ---
  [/antivirus|virus protection|internet security suite/, () => "Best antivirus software"],
  [/password (manager|vault|keeper)/, () => "Best password managers"],
  [/\bvpn\b/, () => "Best VPNs"],
  [/cloud (storage|backup)|online storage/, () => "Best cloud storage"],

  // --- wearables ---
  [/smart ring|oura/, () => "Best smart rings"],
  [/sleep tracker|sleep tracking/, () => "Best sleep trackers"],
  [/running watch|gps watch|watch for running/, () => "Best running watches"],
  [/fitness (band|tracker)|activity tracker|fitbit/, () => "Best fitness trackers"],

  // --- gaming ---
  [/gaming handheld|handheld (console|gaming|pc)|steam deck|rog ally/, () => "Best gaming handhelds"],
  [/gaming headset|headset for gaming/, () => "Best gaming headsets"],
  [/controller (for|pc)|game ?pad|xbox controller|ps5 controller/, () => "Best PC controllers"],
  [/gaming chair/, () => "Best gaming chairs"],

  // --- India price tiers ---
  [/(phone|mobile|smartphone)/, (kw) => { const m = kw.match(/\b(\d{4,6})\b/); return m ? "Best phones under Rs " + m[1] + " (India)" : "Best phones (India)"; }],
  [/(laptop|notebook)/, (kw) => { const m = kw.match(/\b(\d{4,6})\b/); if (/video editing|editing/.test(kw)) return "Best laptops for video editing"; if (/office|work/.test(kw)) return "Best laptops for office work"; return m ? "Best laptops under Rs " + m[1] + " (India)" : "Best laptops"; }],

  // --- how-to ---
  [/(record|recording|screencast).*screen|screen.*record/, () => "How to screen record"],
  [/background.*(remove|delete|erase)|remove.*background/, () => "How to remove the background from an image"],
  [/split screen|snap window|side by side window/, () => "How to split screen on Windows"],
  [/speed up.*(computer|pc|laptop)|make.*(computer|pc|laptop).*faster|slow (computer|pc|laptop)/, () => "How to speed up your computer"],
  [/(free up|clear|clean).*(disk|storage|space|cache)|disk space|storage full/, (kw) => /android|phone|iphone/.test(kw) ? "How to clear storage on your phone" : "How to free up disk space on your PC"],
  [/transfer.*(data|content|contact|whatsapp)|switch.*phone|move.*(data|whatsapp)/, () => "How to transfer data to a new phone"],
  [/battery (life|backup|health|drain)|save battery|improve battery/, () => "How to improve phone battery life"],
  [/block.*(spam|unknown|robo).*call|spam call/, () => "How to block spam calls"],
  [/fix.*(wifi|wi-fi|internet)|wifi (not working|keeps dropping|slow)|no internet/, () => "How to fix WiFi problems"],
  [/airpod.*(windows|pc|laptop)|connect airpod/, () => "How to connect AirPods to Windows"],
  [/transfer files.*(phone|pc|computer)|send files.*(phone|pc)|phone to pc/, () => "How to transfer files between phone and PC"],
  [/dual monitor|two monitor|second monitor|multiple monitor/, () => "How to set up dual monitors"],
];
function conceptOf(kw: string): string | null {
  const w = kw.toLowerCase();
  for (const [re, fn] of CONCEPTS) if (re.test(w)) return fn(w);
  return null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The Ads API regularly answers a 4-seed request with 503 DEADLINE_EXCEEDED.
 * Retry with backoff, then fall back to querying each seed on its own — the
 * smaller request nearly always succeeds where the batched one timed out.
 */
async function ideasWithRetry(seeds: string[], geo: string): Promise<KeywordIdea[]> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await generateKeywordIdeas(seeds, { geo });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!/503|UNAVAILABLE|DEADLINE_EXCEEDED|500|INTERNAL/.test(msg)) throw e;
      await sleep(1500 * (attempt + 1));
    }
  }
  const out: KeywordIdea[] = [];
  for (const seed of seeds) {
    try {
      out.push(...(await generateKeywordIdeas([seed], { geo })));
      await sleep(600);
    } catch {
      /* skip a seed that will not answer */
    }
  }
  return out;
}

async function main() {
  console.log(`\n🔎 DEEP KEYWORD RESEARCH — ${CLUSTERS.length} clusters (India + US)\n`);
  const uniq = new Map<string, KeywordIdea & { theme: string; geo: string }>();
  for (const c of CLUSTERS) {
    process.stdout.write(`  • ${c.theme.padEnd(34)} `);
    try {
      const ideas = await ideasWithRetry(c.seeds, GEO[c.geo]);
      let added = 0;
      for (const idea of ideas) { const key = idea.keyword.toLowerCase().trim(); if (!uniq.has(key)) { uniq.set(key, { ...idea, theme: c.theme, geo: c.geo }); added++; } }
      console.log(`${ideas.length} ideas (${added} new)`);
    } catch (e) { console.log(`✖ ${String(e).slice(0, 70)}`); }
    await sleep(400);
  }

  const all = [...uniq.values()];
  const fresh = all.filter((k) => k.avgMonthlySearches >= 200 && !overlapsExisting(k.keyword) && !BLOCK.test(k.keyword) && !NOISE.test(k.keyword));

  // group into distinct topics
  type Topic = { topic: string; geo: string; repKeyword: string; repVol: number; clusterVol: number; variants: number; difficulty: number; comp: string; cpcHigh: number; bucket: string; value: number };
  const topics = new Map<string, Topic>();
  for (const k of fresh) {
    const concept = conceptOf(k.keyword);
    const label = concept || ("(long-tail) " + [...new Set(toks(k.keyword))].sort().join(" "));
    const geoLabel = concept ? (label.includes("(India") ? "india" : label.includes("Windows") || label.startsWith("Best AI") || /antivirus|password|vpn|cloud|vacuum|monitor|webcam|desk|mouse|handheld|2-in-1|programming|video editing|security camera|background/i.test(label) ? "us" : k.geo) : k.geo;
    const key = label + "|" + geoLabel;
    const d = difficulty(k), v = value(k);
    const cur = topics.get(key);
    if (!cur) {
      topics.set(key, { topic: label, geo: geoLabel, repKeyword: k.keyword, repVol: k.avgMonthlySearches, clusterVol: k.avgMonthlySearches, variants: 1, difficulty: d, comp: k.competition, cpcHigh: k.highBid, bucket: bucketOf(d), value: v });
    } else {
      cur.clusterVol += k.avgMonthlySearches; cur.variants++;
      if (k.avgMonthlySearches > cur.repVol) { cur.repKeyword = k.keyword; cur.repVol = k.avgMonthlySearches; cur.difficulty = d; cur.comp = k.competition; cur.cpcHigh = k.highBid; cur.bucket = bucketOf(d); cur.value = v; }
    }
  }
  const list = [...topics.values()].filter((t) => t.repVol >= 500 && !t.topic.startsWith("(long-tail)")).sort((a, b) => b.value - a.value);
  const buckets = { LOW: list.filter((t) => t.bucket === "LOW"), MEDIUM: list.filter((t) => t.bucket === "MEDIUM"), HIGH: list.filter((t) => t.bucket === "HIGH") };

  console.log(`\n📊 ${all.length} raw ideas → ${list.length} distinct topics  |  LOW ${buckets.LOW.length} · MEDIUM ${buckets.MEDIUM.length} · HIGH ${buckets.HIGH.length}\n`);
  const pad = (s: string | number, n: number) => String(s).padEnd(n);
  for (const b of ["LOW", "MEDIUM", "HIGH"] as const) {
    console.log(`\n===== ${b} DIFFICULTY =====`);
    console.log(pad("TOPIC", 50) + pad("VOL/mo", 9) + pad("KD", 5) + pad("CPC$", 8) + "GEO");
    console.log("-".repeat(78));
    for (const t of buckets[b].slice(0, 20))
      console.log(pad(t.topic.slice(0, 48), 50) + pad(t.repVol.toLocaleString(), 9) + pad(t.difficulty, 5) + pad(`$${t.cpcHigh}`, 8) + t.geo);
  }

  const dir = path.join(process.cwd(), "research");
  mkdirSync(dir, { recursive: true });
  const out = path.join(dir, "deep-opportunity.json");
  const clean = (arr: Topic[]) => arr.map((t) => ({ topic: t.topic, repKeyword: t.repKeyword, vol: t.repVol, clusterVol: t.clusterVol, variants: t.variants, difficulty: t.difficulty, bucket: t.bucket, comp: t.comp, cpcHigh: t.cpcHigh, geo: t.geo }));
  writeFileSync(out, JSON.stringify({
    generatedFor: "toptechs.space",
    method: "distinct topics via synonym folding; estimated organic difficulty = 0.40*volume + 0.30*specificity + 0.20*advComp + 0.10*brand (KP competition = advertiser comp, not organic KD)",
    totals: { raw: all.length, topics: list.length, low: buckets.LOW.length, medium: buckets.MEDIUM.length, high: buckets.HIGH.length },
    LOW: clean(buckets.LOW), MEDIUM: clean(buckets.MEDIUM), HIGH: clean(buckets.HIGH),
  }, null, 2), "utf8");
  writeFileSync(path.join(dir, "raw-keywords.json"),
    JSON.stringify(fresh.map((k) => ({ k: k.keyword, v: k.avgMonthlySearches, c: k.competitionIndex, b: k.highBid, g: k.geo, t: k.theme }))), "utf8");
  console.log(`\n✔ saved → ${path.relative(process.cwd(), out).replace(/\\/g, "/")}`);
}

main().catch((e) => { console.error(`✖ ${e instanceof Error ? e.message : e}`); process.exit(1); });
