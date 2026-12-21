// Keyword research via Google Ads API / Keyword Planner.
//
//   npm run keywords -- "best laptop for students"
//   npm run keywords -- "laptop for students" "gaming laptop"   (multiple seeds)
//   npm run keywords -- "smartphone under 20000" us             (last arg = geo: india|us|uae|uk)
//
// Prints live monthly search volume + competition (India by default) and saves
// the full sorted list to research/keywords-<seed>.json.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { generateKeywordIdeas, GEO } from "../src/lib/googleads";
import { loadAdsEnv } from "../src/lib/ads-env";

// Credentials come from the shared loader, which reads the ONE .env in the
// Writing Automation folder. This script used to inline its own loader that
// path.join()'d an absolute path onto cwd, producing a broken "<cwd>/<absolute path>"
// and silently finding nothing.
loadAdsEnv();

function slug(s: string) {
  return s.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").slice(0, 40);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: npm run keywords -- "seed keyword" ["seed2" ...] [geo: india|us|uae|uk]');
    process.exit(1);
  }

  const geoKeys = Object.keys(GEO);
  let geo = "india";
  if (geoKeys.includes(args[args.length - 1])) geo = args.pop() as string;
  const seeds = args;

  console.log(`\n🔎 Keyword Planner — seeds: ${seeds.map((s) => `"${s}"`).join(", ")}  |  geo: ${geo}\n`);
  const ideas = await generateKeywordIdeas(seeds, { geo: (GEO as Record<string, string>)[geo] });

  const pad = (s: string | number, n: number) => String(s).padEnd(n);
  console.log(pad("KEYWORD", 46) + pad("VOL/mo", 10) + pad("COMPETITION", 14) + "CPC (low–high)");
  console.log("-".repeat(90));
  for (const k of ideas.slice(0, 60)) {
    console.log(
      pad(k.keyword.slice(0, 44), 46) +
        pad(k.avgMonthlySearches.toLocaleString(), 10) +
        pad(`${k.competition} (${k.competitionIndex})`, 14) +
        `${k.lowBid}–${k.highBid}`
    );
  }

  const easy = ideas.filter((k) => k.competition !== "HIGH" && k.avgMonthlySearches >= 200);
  console.log(`\n🟢 LOW/MED-COMPETITION OPPORTUNITIES (vol ≥ 200): ${easy.length}`);
  easy.slice(0, 25).forEach((k) =>
    console.log(`   ${pad(k.keyword.slice(0, 44), 46)} ${pad(k.avgMonthlySearches.toLocaleString(), 8)} ${k.competition}`)
  );

  const dir = path.join(process.cwd(), "research");
  mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `keywords-${slug(seeds[0])}-${geo}.json`);
  writeFileSync(out, JSON.stringify({ seeds, geo, generatedFor: "toptechs.space", ideas }, null, 2), "utf8");
  console.log(`\n✔ ${ideas.length} keywords saved → ${path.relative(process.cwd(), out).replace(/\\/g, "/")}`);
}

main().catch((e) => { console.error(`✖ ${e instanceof Error ? e.message : e}`); process.exit(1); });
