// Load a restore file (categories, admin users, posts) into the database DATABASE_URL
// points at. Upserts by slug/email, so it is safe to run again.
//
//   npx tsx scripts/restore-to-mongo.ts <restore.json>           dry run
//   npx tsx scripts/restore-to-mongo.ts <restore.json> --apply
//
// Post records carry categorySlug instead of categoryId; ids are kept when present.
import { readFileSync, existsSync } from "fs";
import { randomBytes } from "crypto";
import { PrismaClient } from "@prisma/client";

function dbUrl(): string {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const l of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = l.match(/^﻿?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL");
}
const newId = () => "c" + randomBytes(12).toString("hex");

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  const data = JSON.parse(readFileSync(file, "utf8"));
  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  console.log(`restore file: ${data.categories.length} categories, ${data.adminUsers.length} admin users, ${data.posts.length} posts`);
  if (!apply) { console.log("dry run — pass --apply"); await db.$disconnect(); return; }

  const catId: Record<string, string> = {};
  for (const c of data.categories) {
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description ?? null },
      create: { id: c.id, name: c.name, slug: c.slug, description: c.description ?? null, createdAt: new Date(c.createdAt) },
    });
    catId[c.slug] = row.id;
  }
  for (const u of data.adminUsers) {
    await db.adminUser.upsert({
      where: { email: u.email },
      update: { passwordHash: u.passwordHash, name: u.name },
      create: { id: u.id, email: u.email, passwordHash: u.passwordHash, name: u.name, createdAt: new Date(u.createdAt) },
    });
  }
  let n = 0;
  for (const p of data.posts) {
    const fields = {
      title: p.title, excerpt: p.excerpt, content: p.content, coverImage: p.coverImage ?? null,
      published: p.published, featured: p.featured, views: p.views ?? 0,
      metaTitle: p.metaTitle ?? null, metaDesc: p.metaDesc ?? null, tags: p.tags ?? "",
      faqs: p.faqs ?? "[]", products: p.products ?? "[]",
      categoryId: catId[p.categorySlug] ?? null,
      publishedAt: p.publishedAt ? new Date(p.publishedAt) : null,
    };
    await db.post.upsert({
      where: { slug: p.slug },
      update: fields,
      create: { id: p.id ?? newId(), slug: p.slug, ...fields, createdAt: p.publishedAt ? new Date(p.publishedAt) : new Date() },
    });
    n++;
  }
  console.log(`saved ${data.categories.length} categories, ${data.adminUsers.length} admin users, ${n} posts.`);
  console.log(`database now holds ${await db.post.count()} posts, ${await db.post.count({ where: { published: true } })} published.`);
  await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
