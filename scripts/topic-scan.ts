// Topic scan via Google Ads Keyword Planner (READ-ONLY, keyword research only).
//
//   npx tsx scripts/topic-scan.ts
//
// Runs a set of candidate buying-guide topics (India) through
// generateKeywordIdeas and prints, per topic, the head keyword's monthly volume
// plus its biggest close variants (printed only).
// Keyword Planner "competition" is advertiser competition, NOT ranking
// difficulty; check KD separately (Ahrefs / Semrush).

import { readFileSync, existsSync } from "fs";
import path from "path";
import { generateKeywordIdeas, GEO } from "../src/lib/googleads";

for (const file of [
  "Google keyword planner/.env",
  ".env.local",
  ".env",
]) {
  const full = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
  if (!existsSync(full)) continue;
  for (const raw of readFileSync(full, "utf8").split(/\r?\n/)) {
    const line = raw.replace(/^\uFEFF/, "");
    if (line.trim().startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

// head keyword first; the rest are seeds that widen the idea list
const TOPICS: string[][] = [
  ["best phone under 20000", "phone under 20000", "best mobile under 20000"],
  ["best phone under 30000", "phone under 30000", "best mobile under 30000"],
  ["best phone under 25000", "phone under 25000"],
  ["best washing machine", "best washing machine in india", "best front load washing machine"],
  ["best refrigerator", "best refrigerator in india", "best double door refrigerator"],
  ["best mixer grinder", "best mixer grinder in india"],
  ["best microwave oven", "best microwave oven in india"],
  ["best robot vacuum cleaner", "robot vacuum cleaner india"],
  ["best vacuum cleaner for home", "best vacuum cleaner in india"],
  ["best soundbar", "best soundbar under 10000", "best soundbar in india"],
  ["best inverter for home", "best inverter battery", "best inverter in india"],
  ["best trimmer for men", "best beard trimmer", "best trimmer in india"],
  ["best wifi router", "best wifi router for home", "best router in india"],
  ["best printer for home", "best printer for home use"],
  ["best laptop under 40000", "laptop under 40000"],
  ["best laptop under 60000", "laptop under 60000"],
  ["best laptop under 70000", "laptop under 70000"],
  ["best 55 inch tv", "best 4k tv", "best smart tv under 50000"],
  ["best smart tv under 20000", "tv under 20000"],
  ["best electric kettle", "electric kettle"],
  ["best hair dryer", "best hair dryer for women"],
  ["best camera phone", "best camera phone under 30000"],
  ["best gaming phone", "best gaming phone under 30000"],
  ["best induction cooktop", "best induction stove"],
  ["best dishwasher", "best dishwasher in india"],
  ["best earbuds under 5000", "best tws under 5000"],
  ["best tablet under 30000", "best tablet for students"],
  ["best monitor for office work", "best monitor under 15000"],
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const out: { topic: string; head: number; comp: string; cpc: number; variants: { k: string; v: number }[] }[] = [];
  for (const seeds of TOPICS) {
    const ideas = await generateKeywordIdeas(seeds, { geo: GEO.india });
    const head = ideas.find((x) => x.keyword.toLowerCase() === seeds[0]);
    const near = ideas
      .filter((x) => seeds.some((s) => x.keyword.includes(s.split(" ").slice(-2).join(" "))) || seeds.includes(x.keyword))
      .slice(0, 6)
      .map((x) => ({ k: x.keyword, v: x.avgMonthlySearches }));
    out.push({ topic: seeds[0], head: head?.avgMonthlySearches ?? 0, comp: head ? `${head.competition} ${head.competitionIndex}` : "-", cpc: head?.highBid ?? 0, variants: near });
    console.log(`${seeds[0].padEnd(34)} ${String(head?.avgMonthlySearches ?? 0).padStart(7)}/mo  ${(head ? head.competition : "-").padEnd(6)}  | ${near.slice(0, 4).map((n) => `${n.k} ${n.v}`).join(" ; ")}`);
    await sleep(1200);
  }
})().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
