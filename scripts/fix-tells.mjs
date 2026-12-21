// Clear the mechanical AI tells the Vale gate flags across every post.
//
//   node scripts/fix-tells.mjs          preview counts
//   node scripts/fix-tells.mjs --apply
//
// Four patterns, all judged safe to change in bulk:
//   1. "The bottom line" headings  -> a heading naming the topic (Vale flags this
//      twice: WrapUpHeadings and House.Idioms, 40 hits across the site)
//   2. "in this guide"             -> removed; it describes the article, not the subject
//   3. "a/the single X"            -> the determiner already states the count
//   4. prose semicolons            -> a full stop, which non-native readers parse faster
//
// Semicolons inside HTML entities (&#8377; &mdash;) are excluded by lookbehind,
// otherwise every rupee sign in the post would be mangled.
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

// Rename the wrap-up heading to the thing the section is actually about.
const WRAP = {
  "best-air-fryer": "Which air fryer to buy",
  "best-air-purifier-for-home": "Which air purifier to buy",
  "best-fitness-band": "Which fitness band to buy",
  "best-gaming-monitor": "Which gaming monitor to buy",
  "best-air-cooler-india": "Which air cooler to buy",
  "best-wireless-mouse": "Which mouse to buy",
  "best-budget-phones": "Which budget phone to buy",
  "best-headphones": "Which headphones to buy",
  "best-foldable-phones": "Which foldable to buy",
  "best-smart-thermostats": "Which thermostat to buy",
  "best-video-doorbell-cameras": "Which doorbell to buy",
  "best-ai-chatbots-for-business": "Which platform to choose",
  "best-ai-chatbots": "Which chatbot to use",
  "best-mechanical-keyboards-for-typing": "Which keyboard to buy",
  "best-over-ear-wireless-headphones": "Which pair to buy",
  "best-smart-home-devices-for-beginners": "Where to start",
  "best-budget-smartwatches": "Which smartwatch to buy",
  "best-gaming-laptops": "Which gaming laptop to buy",
  "best-phones-under-15000-india": "Which phone to buy",
  "best-laptops-for-students-india-2026": "Which laptop to buy",
  "how-to-transfer-data-to-a-new-phone": "What to remember",
  "how-to-set-up-dual-monitors": "What to remember",
  "how-to-take-a-screenshot-on-windows": "What to remember",
  "how-to-screen-record-on-windows": "What to remember",
  "how-to-screen-record-on-mac": "What to remember",
  "how-to-cast-laptop-to-tv": "What to remember",
};

const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function fixPost(slug, html) {
  const counts = { wrap: 0, guide: 0, single: 0, semi: 0 };
  let out = html;

  const heading = WRAP[slug] || "What to buy";
  out = out.replace(/<h2([^>]*)>\s*(?:The bottom line|Bottom line)\s*<\/h2>/gi, (_m, attrs) => {
    counts.wrap++;
    return `<h2${attrs}>${heading}</h2>`;
  });

  out = out.replace(/,?\s+in this guide\b/gi, () => { counts.guide++; return ""; });
  out = out.replace(/\bin this guide\b/gi, () => { counts.guide++; return "here"; });

  out = out.replace(/\b(a|an) single\b/gi, (m) => {
    counts.single++;
    return m[0] === m[0].toUpperCase() ? "One" : "one";
  });
  out = out.replace(/\b(the|this) single\b/gi, (m, det) => {
    counts.single++;
    return det[0] === det[0].toUpperCase() ? upper(det) : det;
  });

  // A prose semicolon joining two clauses. Not an entity terminator.
  out = out.replace(/(?<!&[a-zA-Z#0-9]{1,8})([a-z0-9)\]"'’]); ([a-z])/g, (_m, a, b) => {
    counts.semi++;
    return `${a}. ${b.toUpperCase()}`;
  });

  return { out, counts };
}

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
const apply = process.argv.includes("--apply");

const posts = await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
const total = { wrap: 0, guide: 0, single: 0, semi: 0 };
for (const p of posts) {
  const { out, counts } = fixPost(p.slug, p.content);
  const n = counts.wrap + counts.guide + counts.single + counts.semi;
  if (!n) continue;
  for (const k of Object.keys(total)) total[k] += counts[k];
  console.log(`${p.slug.padEnd(40)} wrap=${counts.wrap} inThisGuide=${counts.guide} single=${counts.single} semicolon=${counts.semi}`);
  if (apply) await db.post.update({ where: { id: p.id }, data: { content: out } });
}
console.log(`\ntotals: ${JSON.stringify(total)}`);
console.log(apply ? "applied." : "preview only — pass --apply");
await db.$disconnect();
