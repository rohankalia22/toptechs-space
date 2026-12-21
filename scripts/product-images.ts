// Download product shots, normalise them, and save them into public/media/products.
//
//   npx tsx scripts/product-images.ts images.json
//
// images.json: [{ "key": "ap-coway-150", "url": "https://m.media-amazon.com/..." }]
//
// Every shot is squared to 760x760 on white with `contain`, so the product
// never crops and all the cards line up regardless of the source aspect ratio.
// mozjpeg q82 keeps them well under 100KB, which matters because a roundup
// loads a dozen of them.
//
// Since 2026-11-15 images are self-hosted (the Vercel Blob store hit its Hobby
// limits and was blocked), so the files land in public/media/products and go
// live with the next deploy at https://www.toptechs.space/media/products/<key>.jpg.
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import path from "path";
import sharp from "sharp";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const DIR = path.join(process.cwd(), "public", "media", "products");
const BASE = "https://www.toptechs.space/media/products";

/** Amazon serves a thumbnail by default; dropping the size modifier gets the original. */
function fullSize(url: string): string {
  return url.replace(/\/images\/W\/[^/]+\/images\/I\//, "/images/I/").replace(/\._[A-Z0-9,_]+_\.(jpg|png|webp)/i, ".$1");
}

async function main() {
  const items: { key: string; url: string }[] = JSON.parse(readFileSync(process.argv[2], "utf8"));
  mkdirSync(DIR, { recursive: true });
  const out: Record<string, string> = {};
  for (const it of items) {
    try {
      const r = await fetch(fullSize(it.url), { headers: { "User-Agent": UA, Referer: "https://www.amazon.in/" } });
      if (!r.ok) { console.log(`x ${it.key}: HTTP ${r.status}`); continue; }
      const raw = Buffer.from(await r.arrayBuffer());
      const jpg = await sharp(raw)
        .resize(760, 760, { fit: "contain", background: { r: 255, g: 255, b: 255 } })
        .flatten({ background: { r: 255, g: 255, b: 255 } })
        .jpeg({ quality: 82, mozjpeg: true, progressive: true })
        .toBuffer();
      writeFileSync(path.join(DIR, `${it.key}.jpg`), jpg);
      out[it.key] = `${BASE}/${it.key}.jpg`;
      console.log(`ok ${it.key}: ${Math.round(raw.length / 1024)}KB -> ${Math.round(jpg.length / 1024)}KB`);
    } catch (e) { console.log(`x ${it.key}: ${(e as Error).message}`); }
  }
  console.log("\nSaved to public/media/products. They go live with the next deploy.");
  console.log("RESULT_JSON=" + JSON.stringify(out, null, 2));
}
main();
