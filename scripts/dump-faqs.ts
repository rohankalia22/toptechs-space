import { readFileSync, existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}
(async()=>{
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const p=await db.post.findUnique({where:{slug:process.argv[2]},select:{faqs:true}});
console.log(JSON.stringify(JSON.parse(p!.faqs||"[]"),null,2));
await db.$disconnect();
})();
