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
  throw new Error("no DATABASE_URL");
}

async function main() {
  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  const slug = process.argv[2];
  if (!slug) {
    const posts = await db.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, publishedAt: true, content: true, category: { select: { slug: true } } },
    });
    for (const p of posts) {
      console.log(`${p.category?.slug ?? "-"}\t${p.slug}\t${p.content.length}\t${p.title}`);
    }
  } else {
    const p = await db.post.findUnique({ where: { slug } });
    if (!p) { console.error("not found"); process.exit(1); }
    writeFileSync(process.argv[3] ?? `_dump-${slug}.html`, p.content);
    console.log(`title: ${p.title}`);
    console.log(`chars: ${p.content.length}`);
    console.log(`wrote: ${process.argv[3] ?? `_dump-${slug}.html`}`);
  }
  await db.$disconnect();
}
main();
