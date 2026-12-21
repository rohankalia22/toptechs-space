// CLI image generator — run from the VS Code terminal.
//
//   npm run gen-image -- "a sleek robot writing code, neon blue" gemini
//   npm run gen-image -- "cyberpunk city skyline"                # defaults to gemini
//   npm run gen-image -- "retro computer" pollinations ./art.jpg # custom output path
//
// Providers: gemini | cloudflare | pollinations
// Saves into public/uploads/ by default and prints the file path.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import crypto from "crypto";

// --- Load env vars from .env.local then .env (Next.js precedence). ---------
for (const file of [".env.local", ".env"]) {
  const full = path.join(process.cwd(), file);
  if (!existsSync(full)) continue;
  for (const line of readFileSync(full, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

// Import AFTER env is loaded (the lib reads process.env at call time anyway).
import { generateImage, providerUnavailable, type Provider } from "../src/lib/imagegen";

const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

async function main() {
  const [prompt, providerArg, outArg] = process.argv.slice(2);

  if (!prompt) {
    console.error('Usage: npm run gen-image -- "your prompt" [provider] [outfile]');
    console.error("Providers: gemini (default) | cloudflare | pollinations");
    process.exit(1);
  }

  const provider = (providerArg || "gemini") as Provider;
  const unavailable = providerUnavailable(provider);
  if (unavailable) {
    console.error(`✖ ${unavailable}`);
    console.error("  Add it to .env.local, or use a different provider.");
    process.exit(1);
  }

  console.log(`⏳ Generating with ${provider}…`);
  const image = await generateImage(provider, { prompt });

  const outPath = outArg
    ? path.resolve(process.cwd(), outArg)
    : path.join(
        process.cwd(),
        "public",
        "uploads",
        `${crypto.randomUUID()}${EXT[image.contentType] ?? ".png"}`
      );

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, image.buffer);

  const rel = path.relative(process.cwd(), outPath).replace(/\\/g, "/");
  console.log(`✔ Saved ${(image.buffer.length / 1024).toFixed(0)} KB → ${rel}`);
  if (rel.startsWith("public/")) {
    console.log(`  Web path: /${rel.slice("public/".length)}`);
  }
}

main().catch((e) => {
  console.error(`✖ ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
