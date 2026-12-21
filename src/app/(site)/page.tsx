import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NewsletterSignup from "@/components/NewsletterSignup";
import AdSlot from "@/components/AdSlot";
import Reveal from "@/components/Reveal";
import HoverPlate from "@/components/HoverPlate";
import VariableHeadline from "@/components/VariableHeadline";
import HeroDeck from "@/components/HeroDeck";
import DeckRotator from "@/components/DeckRotator";
import CoverArt from "@/components/CoverArt";
import DeviceLab from "@/components/DeviceLab";
import { coverSvg, hasCover } from "@/lib/cover-art";
import { buildAtlas, skyOf } from "@/lib/star-atlas";
import { pickHeroGuides } from "@/lib/hero-picks";
import { parseProducts } from "@/lib/award";
import { formatDate, readingTime, postPath, categoryPath, coverThumb, coverSmall } from "@/lib/utils";

export const dynamic = "force-dynamic";

const withCat = { category: { select: { name: true, slug: true } } };

export default async function HomePage() {
  const [guides, latest, categories, mostRead, catCounts] =
    await Promise.all([
    // every buying guide, without its body: the candidates for the lead
    prisma.post.findMany({
      where: { published: true, products: { not: "[]" } },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        products: true,
        publishedAt: true,
        updatedAt: true,
        views: true,
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 24,
      include: withCat,
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { views: "desc" },
      take: 5,
      include: withCat,
    }),
    prisma.post.groupBy({
      by: ["categoryId"],
      where: { published: true },
      _count: { _all: true },
    }),
  ]);

  // The lead: buying guides only, each charted as a star atlas, two rounds of
  // six drawn fresh on every request (see hero-picks.ts).
  const heroPosts = pickHeroGuides(
    guides.flatMap((g) => {
      const atlas = buildAtlas(g.slug, parseProducts(g.products), g.updatedAt);
      return atlas ? [{ ...g, atlas, section: g.category?.slug ?? null, family: skyOf(g.slug).abbr }] : [];
    }),
  );
  const used = new Set<string>(heroPosts.map((p) => p.id));

  // reading time needs the body; most of the lead is already in `latest`
  const bodies = new Map(latest.map((p) => [p.id, p.content]));
  const missing = heroPosts.filter((p) => !bodies.has(p.id)).map((p) => p.id);
  if (missing.length > 0) {
    const rest = await prisma.post.findMany({
      where: { id: { in: missing } },
      select: { id: true, content: true },
    });
    rest.forEach((p) => bodies.set(p.id, p.content));
  }

  // nine, not three: the deck rotates through them in groups of three
  const deck = latest.filter((p) => !used.has(p.id)).slice(0, 9);
  deck.forEach((p) => used.add(p.id));

  const river = latest.filter((p) => !used.has(p.id)).slice(0, 6);

  const countFor = (id: string) =>
    catCounts.find((c) => c.categoryId === id)?._count._all ?? 0;
  const activeCategories = categories
    .map((c) => ({ ...c, count: countFor(c.id) }))
    .filter((c) => c.count > 0);

  return (
    <div>
      <Reveal />
      <HoverPlate />
      <VariableHeadline />

      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        {/* ===== LEAD — buying guides, each with its star atlas ===== */}
        {heroPosts.length > 0 && (
          <HeroDeck
            posts={heroPosts.map((p) => ({
              id: p.id,
              title: p.title,
              href: postPath(p),
              excerpt: p.excerpt,
              category: p.category?.name ?? null,
              date: formatDate(p.publishedAt),
              minutes: readingTime(bodies.get(p.id) ?? ""),
              atlas: p.atlas,
            }))}
          />
        )}

        {/* ===== DECK — nine secondary stories, three at a time ===== */}
        {deck.length > 0 && (
          <DeckRotator
            posts={deck.map((p) => ({
              id: p.id,
              title: p.title,
              href: postPath(p),
              excerpt: p.excerpt,
              category: p.category?.name ?? null,
              minutes: readingTime(p.content),
              cover: coverThumb(p.coverImage),
              coverSvg: coverSvg(p.slug, p.title),
            }))}
          />
        )}

        {/* ===== DEVICE LAB — free hardware tests, one per part of the drawing ===== */}
        <DeviceLab />

        <AdSlot slot="home-feed" />

        {/* ===== THE LATEST ===== */}
        {river.length > 0 && (
          <section className="reveal" id="latest">
            <div className="flex items-baseline justify-between gap-4 pb-4 pt-[var(--sec-gap)]">
              <h2 className="text-[clamp(1.5rem,3vw,2.05rem)]" data-vf>
                The <em className="font-normal italic text-orange">Latest</em>
              </h2>
              <Link href="/#sections" className="py-2 text-[0.85rem] text-orange hover:underline">
                All sections →
              </Link>
            </div>
            <svg className="orbit-rule" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 12 Q 500 -6 1000 12" />
              <circle cx="720" cy="3.4" r="3" />
            </svg>

            <div className="border-t border-ink">
              {river.map((p, i) => (
                <Link
                  key={p.id}
                  href={postPath(p)}
                  className="river-row"
                  data-plate={p.category?.slug ?? "gadgets"}
                  data-plate-label={p.category?.name ?? "TopTechs"}
                >
                  <span className="rnum">{String(i + 1).padStart(2, "0")}</span>
                  {hasCover(p.slug) ? (
                    <span className="rthumb thumb">
                      <CoverArt slug={p.slug} title={p.title} variant="compact" />
                    </span>
                  ) : p.coverImage ? (
                    <span className="rthumb thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverSmall(p.coverImage) ?? undefined}
                        alt=""
                        width={320}
                        height={200}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                  ) : (
                    <span className="rthumb" aria-hidden="true" />
                  )}
                  <span className="min-w-0">
                    <h3 className="text-[clamp(1.12rem,2vw,1.44rem)] leading-[1.16]">
                      {p.title}
                    </h3>
                    <p className="clamp-2 mt-1.5 max-w-[62ch] text-[0.94rem] text-ink-dim">
                      {p.excerpt}
                    </p>
                  </span>
                  <span className="rtag">{p.category?.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ===== MOST READ + HOW WE TEST ===== */}
        <section className="reveal">
          <div className="flex items-baseline justify-between gap-4 pb-4 pt-[var(--sec-gap)]">
            <h2 className="text-[clamp(1.5rem,3vw,2.05rem)]" data-vf>
              Most <em className="font-normal italic text-orange">read</em>
            </h2>
            <span className="meta-line">This week</span>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
            {mostRead.length > 0 && (
              <ol className="m-0 list-none border-t border-ink p-0">
                {mostRead.map((p, i) => (
                  <li key={p.id} className="border-b border-line">
                    <Link href={postPath(p)} className="group flex items-baseline gap-4 py-3.5">
                      <span className="w-6 shrink-0 font-display text-[1.45rem] font-normal italic text-orange">
                        {i + 1}
                      </span>
                      <h3 className="text-[1.05rem] leading-[1.22] transition-colors group-hover:text-orange">
                        {p.title}
                      </h3>
                    </Link>
                  </li>
                ))}
              </ol>
            )}

            <aside className="aside-box">
              <h2 className="text-[1.35rem]">
                How we <em className="font-normal italic text-orange">test</em>
              </h2>
              <p className="mt-2.5 text-[0.97rem] text-ink-dim">
                We buy the gear, live with it, and report what actually held up.
                No sponsored placements, no spec-sheet copy-paste.
              </p>
              <ul className="mt-4 list-none p-0">
                <li><span><b>Bought,</b> not loaned — every unit at retail price.</span></li>
                <li><span><b>Weeks,</b> not hours — daily use before a verdict.</span></li>
                <li><span><b>Local pricing</b> for India, the US and the UAE.</span></li>
                <li><span><b>Plain verdicts</b> — if it isn&apos;t worth it, we say so.</span></li>
              </ul>
            </aside>
          </div>
        </section>

        {/* ===== SECTIONS ===== */}
        {activeCategories.length > 0 && (
          <section className="reveal scroll-mt-28" id="sections">
            <div className="flex items-baseline justify-between gap-4 pb-4 pt-[var(--sec-gap)]">
              <h2 className="text-[clamp(1.5rem,3vw,2.05rem)]" data-vf>Sections</h2>
              <span className="meta-line">
                {activeCategories.reduce((n, c) => n + c.count, 0)} guides
              </span>
            </div>
            <div className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-3">
              {activeCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={categoryPath(c.slug)}
                  className="group flex items-baseline justify-between gap-4 border-b border-line px-0 py-5 transition-colors hover:bg-[var(--accent-soft)] sm:px-4"
                >
                  <span className="font-display text-[1.15rem] font-bold transition-colors group-hover:text-orange">
                    {c.name}
                  </span>
                  <span className="meta-line">{String(c.count).padStart(2, "0")}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ===== NEWSLETTER ===== */}
      <section
        id="newsletter"
        className="mt-[var(--sec-gap)] scroll-mt-28 border-y border-ink"
      >
        <div className="mx-auto grid max-w-[1180px] gap-7 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <h2 className="text-[clamp(1.7rem,3.6vw,2.6rem)]" data-vf>
              The week&apos;s best tech,{" "}
              <em className="font-normal italic text-orange">in one email.</em>
            </h2>
            <p className="mt-3 max-w-[42ch] text-ink-dim">
              New guides, the single best pick per category, and the price drops
              worth acting on.
            </p>
          </div>
          <div>
            <NewsletterSignup />
            <p className="mt-3 text-[0.79rem] text-ink-faint">
              One email a week. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
