// Every post page already renders its FAQ as a collapsible accordion, built
// from the `faqs` column, which is also what feeds FAQPage schema. Several
// posts additionally carry the same questions as plain prose in the body, so
// the reader meets the identical block twice in a row. This removes the prose
// copy and keeps the accordion.
import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";

function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("no DATABASE_URL")}

const norm = (s: string) =>
  s.replace(/<[^>]+>/g, " ")
   .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(+d))
   .replace(/&[a-z]+;/gi, " ")
   .replace(/[^a-z0-9]+/gi, " ")
   .trim()
   .toLowerCase();

(async () => {
  const apply = process.argv.includes("--apply");
  const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
  const posts = await db.post.findMany({ where: { published: true }, select: { id: true, slug: true, content: true, faqs: true } });

  for (const p of posts) {
    let faqs: { q: string }[] = [];
    try { faqs = JSON.parse(p.faqs || "[]"); } catch {}
    if (!faqs.length) continue;

    // The prose FAQ runs from its own <h2> to the next <h2> (or the end).
    const head = p.content.match(/<h2[^>]*>\s*(?:Frequently asked questions|FAQs?|Common questions)[^<]*<\/h2>/i);
    if (!head || head.index === undefined) continue;
    const start = head.index;
    const rest = p.content.slice(start + head[0].length);
    const nextH2 = rest.search(/<h2[\s>]/i);
    const block = nextH2 === -1 ? rest : rest.slice(0, nextH2);
    const end = nextH2 === -1 ? p.content.length : start + head[0].length + nextH2;

    // Only cut when the prose really is the same questions, not a different section.
    const inline = [...block.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) => norm(m[1]));
    const stored = faqs.map((f) => norm(f.q));
    const overlap = inline.filter((q) => stored.includes(q)).length;
    if (!inline.length || overlap < Math.ceil(inline.length * 0.6)) {
      console.log(`${p.slug}: SKIP (${overlap}/${inline.length} questions match the accordion)`);
      continue;
    }

    const out = (p.content.slice(0, start) + p.content.slice(end)).replace(/\n{3,}/g, "\n\n");
    console.log(`${p.slug}: remove ${inline.length} duplicated questions, -${p.content.length - out.length} chars`);
    if (apply) await db.post.update({ where: { id: p.id }, data: { content: out } });
  }
  if (!apply) console.log("\ndry run — pass --apply");
  await db.$disconnect();
})();
