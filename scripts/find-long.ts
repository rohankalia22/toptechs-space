import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
const text=(h:string)=>h.replace(/<[^>]+>/g," ").replace(/&[a-z#0-9]+;/gi," ").replace(/\s+/g," ").trim();
(async()=>{
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
for(const p of await db.post.findMany({where:{published:true},select:{slug:true,content:true}})){
  for(const m of p.content.matchAll(/<p>([\s\S]*?)<\/p>/gi)){
    const w=text(m[1]).split(/\s+/).filter(Boolean).length;
    if(w>55) console.log(`\n### ${p.slug} (${w} words)\n${m[0]}`);
  }
}
await db.$disconnect();
})();
