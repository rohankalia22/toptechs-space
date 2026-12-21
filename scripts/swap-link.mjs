// Swap every Amazon link for one product (by ASIN) to another shop URL, in a
// post's body AND its product cards. Prints sentences that still say "Amazon"
// next to the product so the wording can be fixed by hand.
//
//   node scripts/swap-link.mjs <slug> <ASIN> <new-url>          dry run
//   node scripts/swap-link.mjs <slug> <ASIN> <new-url> --apply
//
// For INRDeals use: https://linkinr.com/?campaign_id=<ID>&inventory_id=D372PM&url=<encoded shop URL>&sub_id1=<slug>
import { readFileSync, existsSync } from "fs";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^﻿?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("no DATABASE_URL")}

const [slug, asin, newUrl] = process.argv.slice(2);
const apply = process.argv.includes("--apply");
if (!slug || !/^B0[A-Z0-9]{8}$/.test(asin || "") || !/^https:\/\//.test(newUrl || "")) {
  console.error("usage: node scripts/swap-link.mjs <slug> <ASIN> <https-url> [--apply]");
  process.exit(1);
}

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: dbUrl() } } });
const p = await db.post.findUnique({ where: { slug } });
if (!p) { console.error(`no post "${slug}"`); process.exit(1); }

const htmlUrl = newUrl.replace(/&/g, "&amp;");
const hrefRx = new RegExp(`href="https://www\\.amazon\\.in/dp/${asin}[^"]*"`, "g");
const n = (p.content.match(hrefRx) || []).length;
const content = p.content.replace(hrefRx, `href="${htmlUrl}"`);

let cards = 0;
const products = JSON.parse(p.products || "[]").map((x) => {
  if (x.url && x.url.includes(`/dp/${asin}`)) { cards++; return { ...x, url: newUrl }; }
  return x;
});

console.log(`${slug}: ${n} body link(s), ${cards} card(s) for ${asin}`);
// Sentences in the paragraphs that hold the swapped link and still mention Amazon.
for (const para of content.match(/<(p|li|td)[^>]*>[\s\S]*?<\/\1>/g) || []) {
  if (para.includes(htmlUrl) && /amazon/i.test(para.replace(/href="[^"]*"/g, ""))) {
    console.log("  CHECK WORDING: " + para.replace(/<[^>]+>/g, "").slice(0, 220));
  }
}
if (n === 0 && cards === 0) { console.error("nothing to swap"); process.exit(1); }
if (apply) {
  await db.post.update({ where: { id: p.id }, data: { content, products: JSON.stringify(products) } });
  console.log("saved.");
} else console.log("dry run — pass --apply");
await db.$disconnect();
