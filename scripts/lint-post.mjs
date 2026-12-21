// Run the Writing Automation Vale gate over post bodies.
//
//   node scripts/lint-post.mjs <slug> [slug2 ...]   lint named posts
//   node scripts/lint-post.mjs --all                lint every published post
//   node scripts/lint-post.mjs --all --summary      counts per post, no detail
//
// Vale's config lives in the Writing Automation folder along with its styles
// (House, Microsoft, proselint, write-good and the ai-tells package), so we
// lint from there rather than copying the rules into this repo and letting the
// two drift.
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from "fs";
import { execFileSync } from "child_process";
import path from "path";

const VALE_DIR = process.env.VALE_DIR || "./vale";
const TMP = path.join(VALE_DIR, "_lint");

function dbUrl() {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL");
}

const NAMED = { lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "\u2014", ndash: "\u2013",
  hellip: "\u2026", rsquo: "\u2019", lsquo: "\u2018", ldquo: "\u201c", rdquo: "\u201d", rarr: "\u2192",
  larr: "\u2190", times: "\u00d7", deg: "\u00b0", trade: "\u2122", reg: "\u00ae", copy: "\u00a9",
  middot: "\u00b7", bull: "\u2022", amp: "&", sup3: "\u00b3", sup2: "\u00b2" };

/** Body prose only: tables, figures and links are not what the prose gate judges. */
function toProse(html) {
  let s = html
    .replace(/<table[\s\S]*?<\/table>/gi, "\n")
    .replace(/<figure[\s\S]*?<\/figure>/gi, "\n")
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1")
    .replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, _n, t) => `\n\n## ${t}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  s = s
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z0-9]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
  return s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });

const args = process.argv.slice(2);
const all = args.includes("--all");
const summary = args.includes("--summary");
const slugs = args.filter((a) => !a.startsWith("--"));

const posts = all
  ? await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, select: { slug: true, content: true } })
  : await db.post.findMany({ where: { slug: { in: slugs } }, select: { slug: true, content: true } });

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });

const rows = [];
for (const p of posts) {
  const file = path.join(TMP, `${p.slug}.md`);
  writeFileSync(file, toProse(p.content), "utf8");
  let out = "";
  try {
    out = execFileSync("vale", ["--no-exit", "--output=JSON", `_lint/${p.slug}.md`], {
      cwd: VALE_DIR, encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
    });
  } catch (e) { out = e.stdout || "{}"; }
  let parsed = {};
  try { parsed = JSON.parse(out); } catch { parsed = {}; }
  const alerts = Object.values(parsed).flat();
  const errors = alerts.filter((a) => a.Severity === "error");
  const byRule = {};
  for (const a of errors) byRule[a.Check] = (byRule[a.Check] || 0) + 1;
  rows.push({ slug: p.slug, errors: errors.length, warnings: alerts.length - errors.length, byRule, alerts: errors });
}

rows.sort((a, b) => b.errors - a.errors);
console.log(`${"SLUG".padEnd(40)}${"ERR".padStart(5)}${"WARN".padStart(6)}   TOP RULES`);
for (const r of rows) {
  const top = Object.entries(r.byRule).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([k, v]) => `${k.replace(/^ai-tells\./, "")}×${v}`).join(" ");
  console.log(`${r.slug.padEnd(40)}${String(r.errors).padStart(5)}${String(r.warnings).padStart(6)}   ${top}`);
}
console.log(`\nTOTAL errors: ${rows.reduce((n, r) => n + r.errors, 0)}`);

if (!summary) {
  for (const r of rows.filter((r) => r.errors)) {
    console.log(`\n--- ${r.slug} ---`);
    for (const a of r.alerts.slice(0, 40)) {
      console.log(`  L${a.Line} [${a.Check.replace(/^ai-tells\./, "")}] ${a.Message.slice(0, 110)}`);
    }
  }
}
await db.$disconnect();
