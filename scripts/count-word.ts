import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
(async()=>{
const words = process.argv.slice(2);
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const posts=await db.post.findMany({where:{published:true},orderBy:{publishedAt:"desc"},select:{slug:true,title:true,excerpt:true,content:true}});
for(const w of words){
  const re=new RegExp(w,"gi");
  console.log(`\n=== "${w}" ===`);
  let tot=0;
  for(const p of posts){
    const inBody=(p.content.match(re)||[]).length;
    const inTitle=(p.title.match(re)||[]).length;
    const inExc=(p.excerpt.match(re)||[]).length;
    if(inBody+inTitle+inExc) {
      console.log(`  ${p.slug}: body=${inBody} title=${inTitle} excerpt=${inExc}`);
      tot+=inBody+inTitle+inExc;
    }
  }
  console.log(`  TOTAL: ${tot}`);
}
await db.$disconnect();
})();
