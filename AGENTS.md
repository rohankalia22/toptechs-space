<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Core Web Vitals are mandatory

Every page, component, blog post, thumbnail, and ad placement MUST respect Core Web Vitals. **Read `research/core-web-vitals.md` before adding UI, images, ads, or client JS.** Non-negotiables: all images carry `width`/`height` (or `aspect-ratio`) to prevent CLS; the hero/cover image loads eagerly with `fetchPriority="high"` while below-the-fold images are `loading="lazy"`; ad slots reserve fixed height; keep client JS minimal (Server Components by default). Targets (75th percentile): **LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1.**

# URL structure

Posts live at **`/<category>/<slug>`**, category pages at **`/<category>`** (clean single-word slugs: `laptops`, `phones`, `ai`, `gadgets`, `how-to`). Legacy `/blog/<slug>` and `/category/<slug>` permanently redirect (route handler + `next.config` redirects) — keep those redirects. If you ever change a slug, add a 301/308 redirect or rankings break.

# Spec coverage in every post

Before publishing any post, run the **`spec-checker`** agent (`.claude/agents/spec-checker.md`) on the draft HTML and spec JSON, and fix everything it reports. The specs a buyer compares first for that product type must appear in the comparison table, at the top of the post (opening paragraph + quick answer box) and in each product's section. For laptops, phones and tablets, RAM and storage are always their own table column and appear in every quick-answer line. Never fill a missing spec from memory: take it from the product's Amazon /dp page or the maker's spec sheet.
