import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
function dbUrl(){for(const f of[".env.local",".env"]){if(!existsSync(f))continue;for(const l of readFileSync(f,"utf8").split(/\r?\n/)){const m=l.match(/^\uFEFF?\s*DATABASE_URL\s*=\s*(.*)$/);if(m)return m[1].trim().replace(/^["']|["']$/g,"")}}throw new Error("x")}

const NAMED: Record<string,string> = {lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",mdash:"\u2014",ndash:"\u2013",hellip:"\u2026",rsquo:"\u2019",lsquo:"\u2018",ldquo:"\u201c",rdquo:"\u201d",rarr:"\u2192",larr:"\u2190",times:"\u00d7",deg:"\u00b0",trade:"\u2122",reg:"\u00ae",copy:"\u00a9",middot:"\u00b7",bull:"\u2022",amp:"&"};
function decode(s:string){return s.replace(/&#x([0-9a-f]+);/gi,(_m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_m,d)=>String.fromCodePoint(parseInt(d,10))).replace(/&([a-z]+);/gi,(m,n)=>NAMED[n.toLowerCase()]??m)}

/** Readable prose: keep structure markers, drop tags, keep link targets visible. */
function toText(html:string){
  let s = html;
  s = s.replace(/<figure[\s\S]*?<\/figure>/gi, (m)=>{
    const alt = m.match(/alt="([^"]*)"/i); return `\n[IMAGE: ${alt?alt[1]:"(no alt)"}]\n`;
  });
  s = s.replace(/<table[\s\S]*?<\/table>/gi, (m)=>{
    const rows=[...m.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(r=>
      [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(c=>decode(c[1].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim())).join(" | "));
    return `\n[TABLE]\n${rows.map(r=>"  "+r).join("\n")}\n[/TABLE]\n`;
  });
  s = s.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,(_m,href,txt)=>`${txt.replace(/<[^>]+>/g,"")} [link: ${href}]`);
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi,(_m,t)=>`\n\n## ${t}\n`);
  s = s.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi,(_m,t)=>`\n\n### ${t}\n`);
  s = s.replace(/<li[^>]*class="v-yes"[^>]*>([\s\S]*?)<\/li>/gi,(_m,t)=>`\n  [YES] ${t}`);
  s = s.replace(/<li[^>]*class="v-no"[^>]*>([\s\S]*?)<\/li>/gi,(_m,t)=>`\n  [NO] ${t}`);
  s = s.replace(/<li[^>]*class="v-note"[^>]*>([\s\S]*?)<\/li>/gi,(_m,t)=>`\n  [NOTE] ${t}`);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi,(_m,t)=>`\n  - ${t}`);
  s = s.replace(/<p[^>]*class="qa-h"[^>]*>([\s\S]*?)<\/p>/gi,(_m,t)=>`\n[${t.toUpperCase()}]`);
  s = s.replace(/<\/p>/gi,"\n\n").replace(/<\/blockquote>/gi,"\n");
  s = s.replace(/<[^>]+>/g,"");
  return decode(s).replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
}

(async()=>{
const db=new PrismaClient({datasources:{db:{url:dbUrl()}}});
const outDir = process.argv[2];
mkdirSync(outDir,{recursive:true});
const posts=await db.post.findMany({where:{published:true},orderBy:{publishedAt:"desc"},include:{category:{select:{slug:true}}}});
const index:string[]=[];
for(const p of posts){
  const url=`/${p.category?.slug??"gadgets"}/${p.slug}`;
  writeFileSync(path.join(outDir,`${p.slug}.txt`),
    `TITLE: ${p.title}\nURL: https://www.toptechs.space${url}\nEXCERPT: ${p.excerpt}\n\n${"=".repeat(70)}\n\n${toText(p.content)}\n`);
  writeFileSync(path.join(outDir,`${p.slug}.html`), p.content);
  index.push(`${p.slug}\t${url}\t${p.title}`);
}
writeFileSync(path.join(outDir,"_index.tsv"), index.join("\n"));
console.log(`wrote ${posts.length} posts to ${outDir}`);
await db.$disconnect();
})();
