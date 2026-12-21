// Generate a post cover with AI, review it, then attach the approved file.
//
//   npm run post-cover -- <slug> <template>            # generate previews
//   npm run post-cover -- <slug> --publish <file>      # attach an approved preview
//
// Templates: spec-bento | product-cluster | cutaway | editorial-hero
//
// Provider is Cloudflare Workers AI (FLUX.1 schnell): ~77 neurons per image
// against a 10,000/day free allowance, so ~130 covers a day at no cost.
// FLUX only emits 1024x1024, so we crop the centre band to our 1200x630.
//
// Generation is non-deterministic, which is why publishing takes a file rather
// than re-rolling: you attach the exact image you looked at.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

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

import sharp from "sharp";
import {
  buildHeroPrompt,
  subjectFromTitle,
  HERO_TEMPLATES,
  COVER_WIDTH,
  COVER_HEIGHT,
} from "../src/lib/hero-prompts";
import { PrismaClient } from "@prisma/client";

const PREVIEW_DIR = "_covers-preview";
const VARIANTS = 3;

/**
 * Resolve the production DATABASE_URL explicitly, .env.local winning over .env.
 *
 * This repo carries two Neon databases: .env points at an older 17-post copy,
 * .env.local at the 23-post database the live site actually reads. Leaving the
 * choice to ambient resolution silently wrote a cover into the stale one, so the
 * URL is read here and handed to Prisma directly — and the host is printed
 * before any write, so the target is never a guess.
 */
function productionDatabaseUrl(): string {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^﻿?\s*DATABASE_URL\s*=\s*(.*)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("No DATABASE_URL found in .env.local or .env");
}

/** Host only — safe to print, unlike the credential-bearing full URL. */
function dbHost(url: string): string {
  return url.replace(/^.*@([^/?]+).*$/, "$1");
}

/**
 * Two Workers AI models, picked with --model:
 *
 *  lucid  Leonardo Lucid Origin. Renders native 1200x630 and honours a real
 *         negative_prompt, so trademarks and garbled signage can actually be
 *         suppressed. Photographic. ~2,200 neurons/image — roughly 4 a day
 *         inside the 10,000/day free allowance.
 *  flux   FLUX.1 schnell. ~77 neurons/image (~130 a day free) but 1024x1024
 *         only, no negative prompt, and a 4-step distilled model: it invents
 *         garbled badges and collapses onto memorised ASUS ROG styling.
 *
 * lucid is the default: at these volumes the quality gap dwarfs the cost gap.
 */
const MODELS = {
  lucid: { path: "@cf/leonardo/lucid-origin", native: true },
  flux: { path: "@cf/black-forest-labs/flux-1-schnell", native: false },
} as const;
type ModelKey = keyof typeof MODELS;

/**
 * Two jobs here.
 *
 * First, things we can never ship: real manufacturer marks (a trademark on an
 * affiliate roundup, and it implies a single brand) and the garbled pseudo-text
 * models scatter over bezels.
 *
 * Second — and this is what makes a cover stop looking generated — the CGI
 * product-ad aesthetic itself. Left alone these models default to a seamless
 * backdrop, one gelled key light, dust-free surfaces and dead-centre symmetry.
 * That reads as a render no matter how sharp it is, so the whole look is named
 * here and pushed away.
 */
const NEGATIVE =
  "brand logo, apple logo, manufacturer badge, text, letters, words, " +
  "typography, watermark, signage, garbled writing, " +
  "3d render, cgi, digital art, illustration, concept art, product mockup, " +
  "seamless studio backdrop, floating objects, perfect symmetry, " +
  "airbrushed, glossy plastic sheen, oversaturated, hdr, " +
  "immaculate, spotless, showroom, advertisement";

/**
 * Normalise to a 1200x630 mozjpeg cover.
 *
 * Always re-encodes, even when the model already emitted the right dimensions:
 * this is the LCP image on the post, and the raw model output runs ~290KB where
 * mozjpeg at q82 lands under half that with no visible loss on a dark photo.
 * Models that only do squares get the centre 16:9 band cropped out first.
 */
async function toCover(raw: Buffer): Promise<Buffer> {
  const meta = await sharp(raw).metadata();
  const alreadyWide = meta.width === COVER_WIDTH && meta.height === COVER_HEIGHT;
  let pipeline = sharp(raw);
  if (!alreadyWide) {
    const side = meta.width ?? 1024;
    const bandHeight = Math.round((side * COVER_HEIGHT) / COVER_WIDTH);
    pipeline = pipeline
      .extract({ left: 0, top: Math.round((side - bandHeight) / 2), width: side, height: bandHeight })
      .resize(COVER_WIDTH, COVER_HEIGHT, { fit: "fill" });
  }
  return pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true }).toBuffer();
}

async function generate(model: ModelKey, prompt: string, seed: number): Promise<Buffer> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) {
    throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be set.");
  }
  const body: Record<string, unknown> =
    model === "lucid"
      ? {
          prompt,
          negative_prompt: NEGATIVE,
          width: COVER_WIDTH,
          height: COVER_HEIGHT,
          steps: 28,
          guidance: 4.5,
          seed,
        }
      : // flux-1-schnell rejects `seed` outright ("Additional or unevaluated
        // properties '/seed' not allowed"), so variety has to come from the
        // prompt instead. A short varying suffix gives each roll a different
        // composition without changing the subject.
        { prompt: `${prompt} Variation ${seed}.`, steps: 8 };

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODELS[model].path}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  const data = (await res.json()) as {
    result?: { image?: string };
    errors?: { message?: string }[];
  };
  if (!data.result?.image) {
    throw new Error(data.errors?.[0]?.message ?? `Cloudflare error ${res.status}`);
  }
  return Buffer.from(data.result.image, "base64");
}

async function main() {
  const args = process.argv.slice(2);
  const slug = args[0];
  const publishIdx = args.indexOf("--publish");
  const publishFile = publishIdx >= 0 ? args[publishIdx + 1] : undefined;

  const modelIdx = args.indexOf("--model");
  const modelArg = modelIdx >= 0 ? args[modelIdx + 1] : undefined;
  if (modelArg && !(modelArg in MODELS)) {
    console.error(`Unknown model "${modelArg}". Options: ${Object.keys(MODELS).join(" | ")}`);
    process.exit(1);
  }
  const model = (modelArg ?? "lucid") as ModelKey;

  // The template is the first positional arg, if it isn't a flag or a flag value.
  const positional = args
    .slice(1)
    .filter((a, i, all) => !a.startsWith("--") && !all[i - 1]?.startsWith("--"));
  const templateId = positional[0] ?? "product-cluster";

  if (!slug) {
    console.error("usage: npm run post-cover -- <slug> [template] [--model lucid|flux]");
    console.error("       npm run post-cover -- <slug> --publish <file>");
    console.error("templates: " + HERO_TEMPLATES.map((t) => t.id).join(" | "));
    process.exit(1);
  }

  const url = productionDatabaseUrl();
  console.log(`database: ${dbHost(url)}`);
  const db = new PrismaClient({ datasources: { db: { url } } });
  const post = await db.post.findUnique({
    where: { slug },
    select: { id: true, title: true, slug: true, coverImage: true },
  });
  if (!post) {
    console.error(`No post with slug "${slug}".`);
    await db.$disconnect();
    process.exit(1);
  }

  if (publishFile) {
    if (!existsSync(publishFile)) {
      console.error(`No such file: ${publishFile}`);
      await db.$disconnect();
      process.exit(1);
    }
    // Re-encode on the way out too: previews may have been produced by an
    // earlier run, or dropped in by hand, and this is the post's LCP image.
    const original = readFileSync(publishFile);
    const optimised = await toCover(original);
    console.log(
      `optimised:      ${(original.length / 1024).toFixed(0)}KB -> ` +
        `${(optimised.length / 1024).toFixed(0)}KB`
    );
    const { put } = await import("@vercel/blob");
    const blob = await put(`covers/${slug}.jpg`, optimised, {
      access: "public",
      contentType: "image/jpeg",
      addRandomSuffix: true,
    });
    console.log(`previous cover: ${post.coverImage ?? "(none)"}`);
    await db.post.update({ where: { id: post.id }, data: { coverImage: blob.url } });
    console.log(`new cover:      ${blob.url}`);
    console.log(`attached to:    ${post.title}`);
    await db.$disconnect();
    return;
  }

  // Both models want the cleaned subject rather than the SEO headline. lucid
  // reads long prompts happily; schnell's ~256-token window does not.
  const subject = subjectFromTitle(post.title);
  const prompt = buildHeroPrompt(templateId, subject, model === "lucid" ? "long" : "short");
  console.log(`post:     ${post.title}`);
  console.log(`subject:  ${subject}`);
  console.log(`template: ${templateId}`);
  console.log(`model:    ${MODELS[model].path}`);
  console.log(`prompt:   ${prompt.length} chars`);
  mkdirSync(PREVIEW_DIR, { recursive: true });

  // Fixed seeds so a run is reproducible and previews stay distinct.
  for (const seed of [3, 17, 42, 91].slice(0, VARIANTS)) {
    try {
      const cover = await toCover(await generate(model, prompt, seed));
      const out = path.join(PREVIEW_DIR, `${slug}-${templateId}-s${seed}.jpg`);
      writeFileSync(out, cover);
      console.log(`  ${out}  (${(cover.length / 1024).toFixed(0)}KB)`);
    } catch (e) {
      // The safety filter false-positives on ordinary product wording, and the
      // free allowance can run out mid-batch; one bad roll shouldn't lose the rest.
      console.log(`  seed ${seed} failed: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log("Review them, then attach the one you like:");
  console.log(`  npm run post-cover -- ${slug} --publish ${PREVIEW_DIR}/<file>.jpg`);
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
