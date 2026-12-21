// Add the product links that are missing from the Quick Answer card and the
// comparison table in older posts.
//
//   node scripts/link-qa-table.mjs           dry run
//   node scripts/link-qa-table.mjs --apply
//
// URLs are NEVER invented. Every link comes from one of two sources that
// already exist in that same post:
//   1. the products JSON column (name + url)
//   2. anchor text -> href pairs already present in the article body
// A name with no match is left as plain text and reported, so nothing gets
// pointed at the wrong product.
import { readFileSync, existsSync } from "fs";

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

const norm = (s) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#8377;/g, "")
  .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/** Pick the best URL for a display name from the post's own link sources.
 *  Deliberately strict, because a wrong link is worse than a missing one:
 *    - an exact name match always wins
 *    - a cell inside a longer product name needs 10+ chars ("MX Master 3S"
 *      is fine; the bare word "Personal" in a cooler-type table is not)
 *    - a product name inside a longer cell must sit at the START, so a
 *      battery-claim cell like "120 hours (boAt Nirvana Ion)" is left alone
 */
function resolve(name, sources) {
  const n = norm(name);
  if (!n) return null;
  let best = null, bestLen = 0;
  for (const { key, url } of sources) {
    const k = norm(key);
    if (!k) continue;
    if (k === n) return url;
    let ok = false;
    if (k.includes(n) && n.length >= 10) ok = true;
    else if (n.includes(k) && n.startsWith(k) && k.length >= 8) ok = true;
    if (!ok) continue;
    const len = Math.min(k.length, n.length);
    if (len > bestLen) { best = url; bestLen = len; }
  }
  return best;
}

const A = (url, inner) =>
  `<a href="${url}" target="_blank" rel="nofollow noopener sponsored">${inner}</a>`;

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
const apply = process.argv.includes("--apply");

const posts = await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
let totalQa = 0, totalTbl = 0, changed = 0;
const unresolved = [];

for (const p of posts) {
  let c = p.content;

  // ---- build this post's own link sources
  const sources = [];
  for (const pr of JSON.parse(p.products || "[]")) {
    if (pr.name && pr.url) sources.push({ key: pr.name, url: pr.url.replace(/&(?!amp;)/g, "&amp;") });
  }
  for (const m of c.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (/amazon|link\.amazon/i.test(m[1])) sources.push({ key: m[2], url: m[1] });
  }
  if (!sources.length) continue;

  let qaAdded = 0, tblAdded = 0;

  // ---- Quick Answer:  <span>Name</span>  ->  <span><a ...>Name</a></span>
  c = c.replace(/<div class="qa">[\s\S]*?<\/div>/, (block) =>
    block.replace(/<span>(?!<a)([^<][\s\S]*?)<\/span>/g, (whole, inner) => {
      const url = resolve(inner, sources);
      if (!url) { unresolved.push(`${p.slug}  QA   "${norm(inner).slice(0, 44)}"`); return whole; }
      qaAdded++;
      if (process.env.MAPCHECK) console.log("  "+p.slug.padEnd(38)+"QA   "+inner.replace(/<[^>]+>/g,"").slice(0,34).padEnd(36)+"-> "+((url.match(/\/dp\/([A-Z0-9]{10})/)||url.match(/link\.amazon\/(\w+)/)||[,"?"])[1]));
      return `<span>${A(url, inner)}</span>`;
    })
  );

  // ---- Table: only the FIRST cell of each body row holds the product name.
  // Later cells are specs ("1920 x 1080", "4.2 (13,374)") and must stay plain.
  c = c.replace(/<table>[\s\S]*?<\/table>/g, (tbl) =>
    tbl.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, body) => {
      const first = body.match(/^\s*<td>([\s\S]*?)<\/td>/);
      if (!first) return row;                       // header row
      if (/<a /.test(first[1])) return row;         // already linked
      // the name cell is either <strong>Name</strong> or a bare Name
      const cell = first[1].trim();
      const strongM = cell.match(/^<strong>([^<][^]*?)<\/strong>$/);
      const name = strongM ? strongM[1] : (/^[^<>]+$/.test(cell) ? cell : null);
      if (!name) return row;                        // markup-heavy cell, leave it
      const url = resolve(name, sources);
      if (!url) { unresolved.push(`${p.slug}  TBL  "${norm(name).slice(0, 44)}"`); return row; }
      tblAdded++;
      if (process.env.MAPCHECK) console.log("  "+p.slug.padEnd(38)+"TBL  "+name.replace(/<[^>]+>/g,"").slice(0,34).padEnd(36)+"-> "+((url.match(/\/dp\/([A-Z0-9]{10})/)||url.match(/link\.amazon\/(\w+)/)||[,"?"])[1]));
      const inner = A(url, name);
      const linked = `<td>${strongM ? `<strong>${inner}</strong>` : inner}</td>`;
      return row.replace(first[0], linked);
    })
  );

  if (!qaAdded && !tblAdded) continue;
  changed++; totalQa += qaAdded; totalTbl += tblAdded;
  console.log(`${p.slug.padEnd(40)} +${String(qaAdded).padStart(2)} QA  +${String(tblAdded).padStart(2)} table`);
  if (apply) await db.post.update({ where: { id: p.id }, data: { content: c } });
}

console.log(`\n${changed} posts changed, ${totalQa} quick-answer links, ${totalTbl} table links`);
if (unresolved.length) {
  console.log(`\nleft as plain text (no matching URL in that post) — ${unresolved.length}:`);
  unresolved.slice(0, 40).forEach((u) => console.log("  " + u));
}
console.log(apply ? "\napplied." : "\ndry run — pass --apply");
await db.$disconnect();
