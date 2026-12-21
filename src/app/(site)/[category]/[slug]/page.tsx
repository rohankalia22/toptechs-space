import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import PostCard from "@/components/PostCard";
import AdSlot from "@/components/AdSlot";
import ReadProgress from "@/components/ReadProgress";
import ArticleActions from "@/components/ArticleActions";
import PreferredSourceButton from "@/components/PreferredSourceButton";
import TableOfContents from "@/components/TableOfContents";
import AuthorBox from "@/components/AuthorBox";
import { processArticle } from "@/lib/content";
import { parseFaqs } from "@/lib/faqs";
import { extractProducts } from "@/lib/products";
import { parseProducts } from "@/lib/award";
import { AUTHOR } from "@/lib/author";
import StickyBuyBar from "@/components/StickyBuyBar";
import { formatDate, readingTime, stripHtml, categoryPath, postPath } from "@/lib/utils";
import { hasCover } from "@/lib/cover-art";
import CoverArt from "@/components/CoverArt";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

type Props = { params: Promise<{ category: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { category: { select: { slug: true } } },
  });
  if (!post) return { title: "Article not found" };

  const description = post.metaDesc || post.excerpt || stripHtml(post.content);
  return {
    title: post.metaTitle || post.title,
    description,
    alternates: { canonical: `${siteUrl}${postPath(post)}` },
    robots: post.published ? undefined : { index: false, follow: false },
    openGraph: {
      title: post.metaTitle || post.title,
      description,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { category, slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { category: { select: { name: true, slug: true } } },
  });

  if (!post) notFound();

  // Canonicalise: if the category segment doesn't match the post's real
  // category, 308-redirect to the correct URL (also catches old links).
  if (post.category && post.category.slug !== category) {
    permanentRedirect(postPath(post));
  }

  const isPreview = !post.published;
  if (isPreview) {
    const session = await getSession();
    if (!session) notFound();
  } else {
    // Raw command on purpose. prisma.post.update() would touch the @updatedAt
    // field, so every page view rewrote updatedAt — which fed Google a
    // dateModified that changed on traffic alone and made the "Updated" badge
    // fire on any post with visitors. Bumping the counter directly keeps
    // updatedAt meaning "the content changed".
    prisma
      .$runCommandRaw({ update: "Post", updates: [{ q: { _id: post.id }, u: { $inc: { views: 1 } } }] })
      .catch(() => {});
  }

  const picks = parseProducts(post.products);
  const { html, toc } = processArticle(post.content, picks);
  const faqs = parseFaqs(post.faqs);
  const tocFull =
    faqs.length > 0
      ? [...toc, { id: "faqs", text: "Frequently asked questions" }]
      : toc;

  const related = await prisma.post.findMany({
    where: {
      published: true,
      id: { not: post.id },
      ...(post.categoryId ? { categoryId: post.categoryId } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: { category: { select: { name: true, slug: true } } },
  });

  const url = `${siteUrl}${postPath(post)}`;

  // updatedAt now moves only on a genuine content write (the view counter uses
  // raw SQL), so a 12-hour gap is enough to tell a real revision apart from
  // same-day polish right after publishing.
  const wasUpdated =
    !!post.publishedAt &&
    post.updatedAt.getTime() - post.publishedAt.getTime() > 12 * 60 * 60 * 1000;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    description: post.metaDesc || post.excerpt,
    // Google treats image as required-in-practice for Article rich results.
    // Fall back to the first product shot so a post can never ship without one.
    image: post.coverImage
      ? [post.coverImage]
      : picks.find((p) => p.image)?.image
        ? [picks.find((p) => p.image)!.image as string]
        : undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    // A named person carries far more E-E-A-T weight than a brand byline.
    author: {
      "@type": "Person",
      name: AUTHOR.name,
      jobTitle: AUTHOR.role,
      url: `${siteUrl}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "TopTechs",
      url: siteUrl,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.png`, width: 512, height: 512 },
    },
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    ...(post.category ? { articleSection: post.category.name } : {}),
    keywords: post.tags || undefined,
  };

  // "Best of" roundups are ranked lists; ItemList tells Google and the AI
  // engines the order, which plain Article markup cannot express.
  // Deliberately no Product/offers nodes: prices move daily and stale price
  // markup is penalised harder than absent markup.
  const products = extractProducts(html);
  const itemListLd =
    products.length >= 3
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: post.title,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: products.length,
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            ...(p.image ? { image: p.image } : {}),
            ...(p.url ? { url: p.url } : {}),
          })),
        }
      : null;

  const faqLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  // Home > Category > Post. Google swaps the raw URL in the SERP for this
  // trail, and the Breadcrumbs report in Search Console stays empty without it.
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      ...(post.category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: post.category.name,
              item: `${siteUrl}${categoryPath(post.category.slug)}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: post.category ? 3 : 2,
        name: post.title,
        item: url,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12">
      <ReadProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}
      {itemListLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
        />
      )}

      <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)_230px] lg:gap-10">
        {/* LEFT rail — article actions (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <ArticleActions url={url} title={post.title} />
          </div>
        </aside>

        <article className="min-w-0 max-w-3xl lg:max-w-none">
          {isPreview && (
            <div className="mb-6 flex items-center justify-between gap-3 border border-orange bg-[rgba(255,74,28,0.1)] px-4 py-3 font-mono text-xs uppercase tracking-widest text-orange">
              <span>◆ Draft preview — not visible to the public</span>
              <Link href={`/admin/posts/${post.id}/edit`} className="underline">
                Edit
              </Link>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {post.category && (
              <Link href={categoryPath(post.category.slug)} className="chip">
                {post.category.name}
              </Link>
            )}
            <span className="meta-line">
              By {AUTHOR.name} ·{" "}
              <time dateTime={post.publishedAt?.toISOString()}>
                {formatDate(post.publishedAt)}
              </time>{" "}
              · {readingTime(post.content)} min read
            </span>
            {wasUpdated && (
              <span className="rounded-full border border-orange/45 bg-accent-soft px-2.5 py-0.5 text-[0.72rem] uppercase tracking-[0.09em] text-orange">
                Updated{" "}
                <time dateTime={post.updatedAt.toISOString()}>
                  {formatDate(post.updatedAt)}
                </time>
              </span>
            )}
          </div>

          <h1 className="mt-3 text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.02]">
            {post.title}
          </h1>
          <p className="mt-5 max-w-[52ch] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.5] text-ink-dim">
            {post.excerpt}
          </p>

          {/* Google preferred-source button, right under the title (all screens) */}
          <div className="mt-6">
            <PreferredSourceButton />
          </div>

          {/* Summarize/Share inline on mobile; desktop uses the left rail */}
          <div className="mt-6 lg:hidden">
            <ArticleActions url={url} title={post.title} />
          </div>

          {hasCover(post.slug) ? (
            <CoverArt
              slug={post.slug}
              title={post.title}
              className="tt-art-hero mt-8 border border-line"
            />
          ) : post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt={post.title}
              width={1200}
              height={630}
              fetchPriority="high"
              className="mt-8 h-auto w-full border border-line"
            />
          )}

          {/* Mobile TOC (collapsible) — desktop uses the sticky sidebar */}
          {tocFull.length > 1 && (
            <details className="toc-mobile mt-8 lg:hidden">
              <summary>On this page</summary>
              <ul>
                {tocFull.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>{t.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <AdSlot slot="article-top" />

          <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />

          {faqs.length > 0 && (
            <section className="article-body mt-4">
              <h2 id="faqs">Frequently asked questions</h2>
              {faqs.map((f, i) => (
                <details className="faq" key={i}>
                  <summary>{f.q}</summary>
                  <div className="faq-a">
                    <p>{f.a}</p>
                  </div>
                </details>
              ))}
            </section>
          )}

          {picks[0]?.url && <StickyBuyBar pick={picks[0]} />}

          <AuthorBox />

          <AdSlot slot="article-bottom" />

          {post.tags && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.split(",").filter(Boolean).map((t) => (
                <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-ink-dim">
                  #{t.trim()}
                </span>
              ))}
            </div>
          )}

          {related.length > 0 && (
            <section className="mt-16">
              <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-ink-dim">
                Related articles
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {related.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents items={tocFull} />
          </div>
        </aside>
      </div>
    </div>
  );
}
