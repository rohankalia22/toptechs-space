import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
(async()=>{
const word=process.argv[2];
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const posts=await db.post.findMany({where:{published:true},orderBy:{publishedAt:"desc"}});
const re=new RegExp(`.{0,45}${word}.{0,45}`,"gi");
for(const p of posts){
  for(const f of ["title","excerpt","metaTitle","metaDesc","tags","faqs","products","content"] as const){
    const v=(p as any)[f] as string|null;
    if(!v) continue;
    const hits=v.match(re);
    if(hits) { console.log(`\n### ${p.slug} :: ${f} (${hits.length})`); for(const h of [...new Set(hits)]) console.log(`   …${h.replace(/\s+/g," ")}…`); }
  }
}
await db.$disconnect();
})();
