// Replace a post's body with a rewritten version, without losing the parts
// that are expensive or dangerous to retype.
//
//   npx tsx scripts/rewrite-post.ts <slug> <new.html>            # dry run
//   npx tsx scripts/rewrite-post.ts <slug> <new.html> --apply    # write
//
// The new file is prose only. Everything that carries money or bytes is
// referenced by placeholder and copied verbatim out of the live post:
//
//   [[TABLE:1]]            the nth <table> from the original
//   [[FIG:slug-stem]]      the <figure> whose <img src> contains that stem
//   [[LINK:Anchor Text]]   an <a> reusing the original href for that anchor
//   [[LINK:Anchor|Shown]]  ...with different link text
//
// Affiliate hrefs therefore never pass through a rewrite by hand, and the
// script refuses to save if the outgoing body has fewer of them than it
// started with.

import { readFileSync, existsSync, writeFileSync } from "fs";
import { PrismaClient } from "@prisma/client";

function dbUrl(): string {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL in .env.local or .env");
}

const countAff = (html: string) =>
  (html.match(/tag=toptechs02-21/g) ?? []).length;
const countImg = (html: string) => (html.match(/<img\b/gi) ?? []).length;

async function main() {
  const [slug, file] = process.argv.slice(2);
  const apply = process.argv.includes("--apply");
  if (!slug || !file) {
    console.error("usage: rewrite-post <slug> <new.html> [--apply]");
    process.exit(1);
  }

  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  const post = await db.post.findUnique({ where: { slug } });
  if (!post) {
    console.error(`no post "${slug}"`);
    process.exit(1);
  }
  const src = post.content;

  const tables = src.match(/<table[\s\S]*?<\/table>/gi) ?? [];
  const figures = src.match(/<figure[\s\S]*?<\/figure>/gi) ?? [];
  const figByStem = new Map<string, string>();
  for (const f of figures) {
    const m = f.match(/src="[^"]*\/([^"/]+?)\.(?:jpg|jpeg|png|webp|avif)"/i);
    if (m) figByStem.set(m[1], f);
  }
  const hrefByText = new Map<string, string>();
  for (const m of src.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = m[1];
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    const href = attrs.match(/href="([^"]*)"/)?.[1];
    if (text && href && !hrefByText.has(text)) hrefByText.set(text, attrs);
  }

  let out = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const missing: string[] = [];

  out = out.replace(/\[\[TABLE:(\d+)\]\]/g, (_m, n) => {
    const t = tables[Number(n) - 1];
    if (!t) { missing.push(`TABLE:${n}`); return ""; }
    return t;
  });

  out = out.replace(/\[\[FIG:([^\]:]+?)(?::([^\]]*))?\]\]/g, (_m, stem, alt) => {
    const f = figByStem.get(stem);
    if (!f) { missing.push(`FIG:${stem}`); return ""; }
    return alt ? f.replace(/alt="[^"]*"/, `alt="${alt}"`) : f;
  });

  out = out.replace(/\[\[LINK:([^\]|]+?)(?:\|([^\]]*))?\]\]/g, (_m, key, shown) => {
    const attrs = hrefByText.get(String(key).trim());
    if (!attrs) { missing.push(`LINK:${key}`); return String(shown ?? key); }
    return `<a${attrs}>${shown ?? key}</a>`;
  });

  const leftovers = out.match(/\[\[[^\]]*\]\]/g);
  if (missing.length || leftovers) {
    console.error("unresolved placeholders:", [...new Set([...missing, ...(leftovers ?? [])])].join(", "));
    console.error("available figures:", [...figByStem.keys()].join(", "));
    console.error("tables:", tables.length);
    process.exit(1);
  }

  const before = { aff: countAff(src), img: countImg(src), chars: src.length };
  const after = { aff: countAff(out), img: countImg(out), chars: out.length };
  console.log(`affiliate links: ${before.aff} -> ${after.aff}`);
  console.log(`images:          ${before.img} -> ${after.img}`);
  console.log(`characters:      ${before.chars} -> ${after.chars}`);

  // Deliberately shedding a repeated link (the same search URL cited four
  // times in one article) is a readability fix, not a mistake — but it has to
  // be asked for explicitly, with the number expected.
  const allowIdx = process.argv.indexOf("--allow-link-drop");
  const allowed = allowIdx >= 0 ? Number(process.argv[allowIdx + 1] || 0) : 0;
  if (after.aff < before.aff - allowed) {
    console.error(
      `REFUSING: the rewrite drops ${before.aff - after.aff} affiliate links ` +
        `(allowance ${allowed}). Pass --allow-link-drop <n> if that is intended.`
    );
    process.exit(1);
  }
  if (after.img < before.img) {
    console.error("REFUSING: the rewrite drops images.");
    process.exit(1);
  }

  if (!apply) {
    console.log("dry run — pass --apply to save");
  } else {
    await db.post.update({ where: { id: post.id }, data: { content: out } });
    console.log("saved.");
  }
  await db.$disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
