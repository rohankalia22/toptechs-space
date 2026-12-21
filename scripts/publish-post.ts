// Create or update a post from a JSON spec + an HTML body file.
//
//   npx tsx scripts/publish-post.ts spec.json           # dry run
//   npx tsx scripts/publish-post.ts spec.json --apply
//
// Spec: { slug, title, excerpt, metaTitle, metaDesc, tags, category,
//         coverImage?, contentFile, faqs: [{q,a}], products: [ProductPick] }
// Omitting coverImage leaves any existing cover in place; it never clears one.
//
// FAQs go in the `faqs` column, never inline in the body — the post page
// renders them as an accordion and builds FAQPage JSON-LD from that column,
// and a copy in the body would print the whole block twice.
import { readFileSync, existsSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

function dbUrl(): string {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL");
}

async function main() {
  const specPath = process.argv[2];
  const apply = process.argv.includes("--apply");
  const spec = JSON.parse(readFileSync(specPath, "utf8"));
  const content = readFileSync(path.resolve(path.dirname(specPath), spec.contentFile), "utf8").replace(/^\uFEFF/, "");

  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  const cat = await db.category.findUnique({ where: { slug: spec.category } });
  if (!cat) { console.error(`no category "${spec.category}"`); process.exit(1); }

  const words = content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const imgs = (content.match(/<img\b/gi) || []).length;
  const aff = (content.match(/tag=toptechs02-21/g) || []).length;
  const h2 = (content.match(/<h2[\s>]/gi) || []).length;
  const longParas = [...content.matchAll(/<p>([\s\S]*?)<\/p>/gi)]
    .map((m) => m[1].replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length)
    .filter((n) => n > 55).length;

  console.log(`slug:        ${spec.slug}`);
  console.log(`title:       ${spec.title}  (${spec.title.length} chars)`);
  console.log(`metaTitle:   ${spec.metaTitle}  (${spec.metaTitle.length} chars)`);
  console.log(`metaDesc:    ${spec.metaDesc.length} chars`);
  console.log(`category:    ${cat.name}`);
  console.log(`words:       ${words}   h2: ${h2}   images: ${imgs}   affiliate links: ${aff}`);
  console.log(`faqs:        ${spec.faqs.length}   products: ${spec.products.length}`);
  console.log(`paragraphs over 55 words: ${longParas}`);
  if (/Frequently asked questions/i.test(content)) console.log("WARNING: FAQ heading found in body — it belongs in the faqs column only");

  const data = {
    title: spec.title,
    slug: spec.slug,
    excerpt: spec.excerpt,
    content,
    // Only set the cover when the spec names one. Writing `null` here meant a
    // republish silently wiped whatever dark-cover.mjs had attached, because
    // these specs never carry a coverImage of their own.
    ...(spec.coverImage ? { coverImage: spec.coverImage } : {}),
    published: true,
    featured: false,
    metaTitle: spec.metaTitle,
    metaDesc: spec.metaDesc,
    tags: spec.tags,
    faqs: JSON.stringify(spec.faqs),
    products: JSON.stringify(spec.products),
    categoryId: cat.id,
    publishedAt: new Date(),
  };

  if (!apply) { console.log("\ndry run — pass --apply"); await db.$disconnect(); return; }
  const existing = await db.post.findUnique({ where: { slug: spec.slug } });
  if (existing) {
    const { publishedAt, ...rest } = data;
    await db.post.update({ where: { id: existing.id }, data: rest });
    console.log("\nupdated existing post.");
  } else {
    await db.post.create({ data });
    console.log("\ncreated.");
  }
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
