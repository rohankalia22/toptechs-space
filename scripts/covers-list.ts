import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
(async()=>{const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
for(const p of await db.post.findMany({where:{published:true},orderBy:{publishedAt:"desc"},select:{slug:true,coverImage:true}}))
  console.log(`${p.slug}\t${p.coverImage ? p.coverImage.split("/").pop() : "(NONE)"}`);
await db.$disconnect()})();
