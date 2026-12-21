import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";

function dbUrl(): string {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("no DATABASE_URL");
}

const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

async function main() {
  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  const posts = await db.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, content: true, faqs: true },
  });

  console.log("slug\tfaqDup\tqaBlock\tbrList\tlongParas\tmaxWords\tparas");
  for (const p of posts) {
    let faqCount = 0;
    try { faqCount = JSON.parse(p.faqs || "[]").length; } catch {}
    const inlineFaq = /<h2[^>]*>\s*(?:Frequently asked questions|FAQ[s]?|Common questions)[\s\S]{0,40}?<\/h2>/i.test(p.content);
    const qaBlock = /<blockquote>[\s\S]{0,80}?Quick answer/i.test(p.content);
    const brList = (p.content.match(/<br\s*\/?>/gi) ?? []).length;

    const paras = [...p.content.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => text(m[1]));
    const words = paras.map((t) => t.split(/\s+/).filter(Boolean).length);
    const longParas = words.filter((w) => w > 55).length;
    const maxWords = words.length ? Math.max(...words) : 0;

    console.log(
      [p.slug, inlineFaq && faqCount > 0 ? "DUP" : "-", qaBlock ? "blockquote" : "-",
       brList || "-", longParas || "-", maxWords, paras.length].join("\t")
    );
  }
  await db.$disconnect();
}
main();
