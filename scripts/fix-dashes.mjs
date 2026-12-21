// Replace spaced em dashes across every post body.
//
//   node scripts/fix-dashes.mjs            preview
//   node scripts/fix-dashes.mjs --apply
//
// The spaced em dash is the most recognisable AI tell and the Writing
// Automation Vale gate errors on every one. It is ~75% of the prose errors here.
//
// Replacement is decided per occurrence, because one blanket substitution
// produces either comma splices or stranded fragments:
//
//   paired dashes (parenthetical)  -> brackets if the inside has commas, else commas
//   followed by and/but/so/or/yet  -> comma, never a full stop (it is a conjunction)
//   clause . clause                -> full stop + capital
//   everything else                -> comma
//
// En dashes in ranges (6–7 days) are correct and left alone.
import { readFileSync, existsSync } from "fs";

function dbUrl() {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = l.match(/^﻿?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL");
}

const PROPER = /^(Philips|Coway|Winix|Levoit|Xiaomi|Qubo|Honeywell|Instant|COSORI|Ninja|KENT|Cookwell|SOLARA|Sony|Bose|Apple|Sennheiser|Sonos|Google|Samsung|Motorola|OnePlus|Nothing|Amazon|Ring|eufy|TP-Link|Arlo|Wyze|Nest|ecobee|Lenovo|ASUS|Acer|AOC|LG|Logitech|Redragon|EPOMAKER|Keychron|Aula|RK|JBL|Anker|Soundcore|boAt|Pebble|CrossBeats|Gabit|Ultrahuman|Whoop|Huawei|Fitbit|Amazfit|CMF|Redmi|Bajaj|Symphony|Crompton|Tecno|POCO|iQOO|Vivo|MacBook|Dell|HP|Intel|AMD|NVIDIA|Windows|Mac|Android|iPhone|iOS|Wi-Fi|HDMI|USB|HEPA|OLED|IPS|TN|G-Sync|FreeSync|DLSS|Bluetooth|Alexa|Siri|Gemini|ChatGPT|Claude|Perplexity|Grok|DeepSeek|Meta|Mistral|Max|Premium|I|A|An|The)\b/;

const CONJUNCTION = /^(and|but|so|or|yet|plus|then|though|although|because|while|which|who)\b/i;
const SENTENCE_END = /[a-z0-9%)\]"'’]\s*$/i;

// Verbs that commonly open an imperative sentence in this content.
const IMPERATIVE = /^(tap|check|buy|get|use|look|read|see|press|open|click|skip|take|pick|choose|order|run|keep|make|treat|expect|avoid|budget|start|close|measure|spend|plug|connect|turn|drag|wait|shake|cook|set|add|search|do|don't|note)\b/i;
const CLAUSE_START = /^(it|they|you|we|that|this|there|he|she|the|a|an|his|her|its|their|our|most|many|some|every|each|no|nothing|both|one|two|three|at|in|on|for|with|by)\b/i;

const strip = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const lower = (s) => (PROPER.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Would this text stand on its own as a sentence? */
function isClause(txt) {
  const t = txt.trim();
  if (!t) return false;
  if (CONJUNCTION.test(t)) return false;
  if (IMPERATIVE.test(t)) return true;
  if (CLAUSE_START.test(t)) {
    // "the highest-rated monitor here" is a noun phrase, not a clause, unless a verb follows.
    return /\b(is|are|was|were|has|have|had|does|do|did|can|will|would|should|must|means|needs|comes|gives|makes|costs|runs|works|takes|sits|lasts|adds|beats|starts)\b/i.test(t.split(/\s+/).slice(0, 9).join(" "));
  }
  return false;
}

/** Headings: "Name — descriptor" becomes "Name: descriptor", but never before a conjunction. */
function fixHeadings(html) {
  return html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, inner) => {
    if (!/&mdash;|—/.test(inner)) return full;
    const parts = inner.split(/\s*(?:&mdash;|—)\s*/);
    if (parts.length !== 2) return full;
    const [a, b] = [parts[0].trim(), parts[1].trim()];
    if (CONJUNCTION.test(strip(b))) return `<${tag}${attrs}>${a}, ${b}</${tag}>`;
    return `<${tag}${attrs}>${a}: ${lower(b)}</${tag}>`;
  });
}

/**
 * Paired dashes inside one paragraph are a parenthetical. Convert the pair
 * together so the sentence keeps its spine, instead of turning the closing half
 * into a stranded fragment.
 */
function fixPairs(html) {
  return html.replace(/<p>([\s\S]*?)<\/p>/gi, (full, inner) => {
    const dashes = inner.match(/&mdash;|—/g) || [];
    if (dashes.length !== 2) return full;
    const parts = inner.split(/\s*(?:&mdash;|—)\s*/);
    if (parts.length !== 3) return full;
    const [head, mid, tail] = parts;
    if (!head.trim() || !mid.trim() || !tail.trim()) return full;
    // A full stop inside the middle means these are two separate asides, not a pair.
    if (/[.!?]\s/.test(strip(mid))) return full;
    const joined = /,/.test(strip(mid))
      ? `${head.replace(/\s+$/, "")} (${mid.trim()}) ${tail.replace(/^\s+/, "")}`
      : `${head.replace(/\s+$/, "")}, ${mid.trim()}, ${tail.replace(/^\s+/, "")}`;
    return `<p>${joined}</p>`;
  });
}

function fixRest(html) {
  let out = html;
  const DASH = /&mdash;|—/;
  for (let guard = 0; guard < 600; guard++) {
    const m = DASH.exec(out);
    if (!m) break;
    const i = m.index, len = m[0].length;
    const beforeTxt = strip(out.slice(Math.max(0, i - 200), i));
    const afterTxt = strip(out.slice(i + len, i + len + 200));
    const head = out.slice(0, i).replace(/\s+$/, "");
    let tail = out.slice(i + len).replace(/^\s+/, "");

    let joiner = ", ";
    if (!afterTxt) joiner = "";
    else if (CONJUNCTION.test(afterTxt)) joiner = ", ";
    else if (SENTENCE_END.test(beforeTxt) && isClause(afterTxt)) joiner = ". ";

    if (joiner === ". ") {
      tail = tail.replace(/^((?:<[^>]+>)*)([a-z])/, (_m, tags, ch) => tags + ch.toUpperCase());
    }
    out = head + joiner + tail;
  }
  return out;
}

const transform = (html) => fixRest(fixPairs(fixHeadings(html)));

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
const apply = process.argv.includes("--apply");

const posts = await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
let totalBefore = 0, totalAfter = 0;
for (const p of posts) {
  const before = (p.content.match(/&mdash;|—/g) || []).length;
  if (!before) continue;
  const out = transform(p.content);
  const after = (out.match(/&mdash;|—/g) || []).length;
  totalBefore += before; totalAfter += after;
  console.log(`${p.slug.padEnd(40)} ${String(before).padStart(3)} -> ${after}`);
  if (apply) await db.post.update({ where: { id: p.id }, data: { content: out } });
}
console.log(`\nem dashes: ${totalBefore} -> ${totalAfter}`);
console.log(apply ? "applied." : "preview only — pass --apply");
await db.$disconnect();

export { fixHeadings, fixPairs, fixRest, transform };
