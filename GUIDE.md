# TopTechs — Owner's Guide

Your custom-built tech blog. No coding needed for daily use.

## Start the website (on your computer)

1. Open this folder in a terminal
2. Run: `npm run dev`
3. Open http://localhost:3000 in your browser

## Write and publish posts

1. Go to http://localhost:3000/admin
2. Log in with your admin email and password (stored in the `.env` file in this folder)
3. Click **+ New post** — write with the editor (headings, images, links, lists)
4. Add an **excerpt** (the summary shown on cards and Google) and pick a **category**
5. Click **Publish now** — the post is instantly live, in the sitemap and RSS feed

Tips:
- Mark one post as **Featured** to show it big on the homepage
- Fill the SEO fields only if you want a different title/description for Google
- Manage categories at /admin/categories

## What's built in

- Dark futuristic design, fully mobile-responsive
- SEO: per-post meta tags, Open Graph, JSON-LD article schema, sitemap.xml, robots.txt, RSS feed
- AdSense-ready: ad slots on the homepage and inside articles activate automatically
  once you add `NEXT_PUBLIC_ADSENSE_CLIENT="ca-pub-XXXX"` to `.env` after approval
- Required AdSense pages: About, Contact, Privacy Policy (already written)
- View counter per post, visible in the admin dashboard

## Going live on toptechs.space (when you're ready)

The site currently runs on your computer with a local database. To put it on the
internet for free, ask Claude to help you:
1. Create a free GitHub account and push this code
2. Create a free Vercel account and import the project
3. Switch the database to a free cloud Postgres (Neon or Supabase)
4. Switch image uploads to Vercel Blob storage
5. Point the toptechs.space domain to Vercel

## Important files

- `.env` — your passwords and settings. Never share it or upload it anywhere.
- `prisma/dev.db` — your database (all posts live here). Back it up occasionally.
- `public/uploads/` — images you upload in the editor.
