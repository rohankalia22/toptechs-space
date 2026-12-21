import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
(async()=>{
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const posts=await db.post.findMany({where:{published:true},orderBy:{publishedAt:"desc"},select:{slug:true,content:true}});
let totalAff=0;
console.log("slug\tamazon.in\tlink.amazon\tflipkart\tother-ext\tinternal");
for(const p of posts){
  const hrefs=[...p.content.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  const amz=hrefs.filter(h=>/amazon\.(in|com)/.test(h)).length;
  const short=hrefs.filter(h=>/link\.amazon/.test(h)).length;
  const fk=hrefs.filter(h=>/flipkart/.test(h)).length;
  const other=hrefs.filter(h=>/^https?:/.test(h)&&!/amazon|flipkart/.test(h)).length;
  const internal=hrefs.filter(h=>h.startsWith("/")).length;
  totalAff+=amz+short+fk;
  console.log([p.slug,amz||"-",short||"-",fk||"-",other||"-",internal||"-"].join("\t"));
}
console.log(`\nTOTAL monetised links: ${totalAff}`);
await db.$disconnect();
})();
