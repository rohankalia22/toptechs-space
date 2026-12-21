# TopTechs: a fast, self-hosted tech blog and browser hardware-test suite

This is the source code of [toptechs.space](https://www.toptechs.space), a buying-guide blog for Indian tech shoppers. It is a single Next.js app with three parts:

- **A blog** with a built-in admin editor.
- **Device Lab:** a set of free hardware tests that run in the browser.
- **A publishing toolkit:** scripts for publishing posts, building covers, keyword research and IndexNow pings.

## What's inside

- **Next.js 16 App Router + React 19**, with Server Components by default and very little client JS. Core Web Vitals are a hard rule here, not an extra (see [AGENTS.md](AGENTS.md)).
- **Prisma on MongoDB** for posts, categories and the admin user.
- **Admin panel** at `/admin`:
  - TipTap editor, image upload, featured posts and categories;
  - JWT session cookies through `jose`, with passwords hashed by `bcryptjs`.
- **Device Lab** at `/tools`: 10 hardware tests that run in the browser, plus a laptop finder.
  - The tests cover keyboard, mouse, mic, speakers, webcam, dead pixels, refresh rate, screen resolution, touch screen and gamepad.
  - Everything runs on-device through standard browser APIs, and nothing is uploaded.
- **SEO plumbing:**
  - a dynamic sitemap, RSS at `/rss.xml` and `robots.ts`;
  - clean `/<category>/<slug>` URLs, with permanent redirects from legacy paths;
  - JSON-LD and an IndexNow submit script.
- **Photo covers:** each post's cover image comes with a 640px WebP version for cards and a text-free 320x200 crop for the small thumbnails on the homepage (see `coverThumb()` and `coverSmall()` in [src/lib/utils.ts](src/lib/utils.ts)).
- **"Summarize with AI" and Share buttons** on articles.
- **Ad slots with a fixed height**, so AdSense never shifts the page layout (CLS).

## Not included

Post content and images are not part of this repo, because they live in the database and in `public/media`. These are left out too:
- the blog posts;
- the product photos;
- the cover images;
- analytics.

A fresh install starts with an empty blog, so you add your own posts through the admin panel.

## Run it locally

You need Node 20+ and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone <this repo>
cd toptechs-open-source
cp .env.example .env.local      # then fill in the values
npm install                     # also runs prisma generate
npx prisma db push              # creates the collections
ADMIN_PASSWORD=choose-one npm run db:seed   # admin user + starter categories
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin to sign in.

## Settings

All settings come from environment variables; see [.env.example](.env.example).

- **Required:** `DATABASE_URL`, `SESSION_SECRET` and `NEXT_PUBLIC_SITE_URL`.
- **Optional:**
  - analytics (`NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID`);
  - AdSense (`NEXT_PUBLIC_ADSENSE_CLIENT`);
  - AI image generation (`GEMINI_API_KEY`, or Cloudflare Workers AI);
  - Google Ads keyword research (`GOOGLE_ADS_*`).

The site runs without the optional ones.

## Scripts

The `scripts/` folder holds the publishing toolkit. Run the scripts with `npx tsx scripts/<name>.ts` (or `node` for `.mjs` files):

| Script | What it does |
| --- | --- |
| `publish-post.ts` | Creates or updates a post from a JSON file (dry run unless you pass `--apply`) |
| `edit-post.mjs` | Applies exact find-and-replace edits to a published post (dry run unless you pass `--apply`) |
| `indexnow.ts` | Sends every URL in the sitemap to IndexNow (dry run unless you pass `--submit`) |
| `keyword-research.ts` | Pulls keyword ideas from the Google Ads Keyword Planner API (read-only) |
| `lint-draft.mjs` | Runs a draft through a Vale style gate (set `VALE_DIR`) |
| `check-links.ts` | Counts affiliate, outbound and internal links in each post |

## Deploy

The site is built for Vercel (`vercel.json` pins the Mumbai region), but any Node host that runs `next start` will work. Set the same environment variables on the host.

## Contributing

Issues and pull requests are welcome, especially new browser tests for Device Lab (`src/components/tools/`). Keep new pages fast: Server Components by default, sized images and no layout shift.

## License

[MIT](LICENSE). The code is free to use. The TopTechs name, logo, articles and images are not covered by the license.
