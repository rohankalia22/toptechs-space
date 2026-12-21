// Print a post's body with tables/figures collapsed to the placeholders the
// rewrite harness understands, plus the link and figure keys available.
import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("no DATABASE_URL")}
(async()=>{
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const p=await db.post.findUnique({where:{slug:process.argv[2]}});
if(!p){console.error("not found");process.exit(1)}
let n=0;
let s=p.content.replace(/<table[\s\S]*?<\/table>/gi,()=>`[[TABLE:${++n}]]`);
s=s.replace(/<figure[\s\S]*?<\/figure>/gi,(m)=>{
  const k=m.match(/src="[^"]*\/([^"/]+?)\.(?:jpg|jpeg|png|webp|avif)"/i);
  return `[[FIG:${k?k[1]:"???"}]]`;
});
const links:string[]=[];
for(const m of p.content.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)){
  const t=m[1].replace(/<[^>]+>/g,"").trim();
  if(t&&!links.includes(t))links.push(t);
}
console.log(`##### ${p.title}\n##### LINK keys: ${links.join(" | ")}\n##### tables: ${n}\n`);
console.log(s);
await db.$disconnect();
})();
