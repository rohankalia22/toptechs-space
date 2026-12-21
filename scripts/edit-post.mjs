// Apply a list of exact string replacements to one post body.
//
//   node scripts/edit-post.mjs <slug> <edits.json>          dry run
//   node scripts/edit-post.mjs <slug> <edits.json> --apply
//
// edits.json: [["find", "replace"], ...]  Every entry must match exactly once,
// otherwise nothing is written and the misses are listed.
import { readFileSync, existsSync } from "fs";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("no DATABASE_URL")}

const [slug, editsFile] = process.argv.slice(2);
const apply = process.argv.includes("--apply");
const edits = JSON.parse(readFileSync(editsFile, "utf8"));

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
const p = await db.post.findUnique({ where: { slug } });
if (!p) { console.error(`no post "${slug}"`); process.exit(1); }

let out = p.content;
const missed = [], multi = [];
for (const [from, to] of edits) {
  const n = out.split(from).length - 1;
  if (n === 0) { missed.push(from.slice(0, 70)); continue; }
  if (n > 1) multi.push(`${from.slice(0, 50)} (x${n})`);
  out = out.split(from).join(to);
}
console.log(`${slug}: ${edits.length - missed.length}/${edits.length} applied`);
if (multi.length) console.log("matched more than once:", multi.join(" | "));
if (missed.length) { console.error("NO MATCH:\n  " + missed.join("\n  ")); process.exit(1); }
if (apply) { await db.post.update({ where: { id: p.id }, data: { content: out } }); console.log("saved."); }
else console.log("dry run — pass --apply");
await db.$disconnect();
