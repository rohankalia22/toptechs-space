import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PostCard from "@/components/PostCard";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = await prisma.category.findUnique({ where: { slug: category } });
  if (!cat) return { title: "Category not found" };
  return {
    title: `${cat.name} — News & Reviews`,
    description: cat.description || `Latest ${cat.name} articles on TopTechs.`,
    alternates: { canonical: `${siteUrl}/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = await prisma.category.findUnique({
    where: { slug: category },
    include: {
      posts: {
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        include: { category: { select: { name: true, slug: true } } },
      },
    },
  });

  if (!cat) notFound();

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-ink pb-8">
        <span className="chip">Section</span>
        <h1 className="mt-3 text-[clamp(2.4rem,6vw,4rem)] leading-[0.99]">
          {cat.name}
        </h1>
        {cat.description && (
          <p className="mt-4 max-w-[52ch] text-[1.08rem] leading-relaxed text-ink-dim">
            {cat.description}
          </p>
        )}
        <p className="meta-line mt-4">
          {cat.posts.length} {cat.posts.length === 1 ? "guide" : "guides"} on file
        </p>
      </div>

      <section className="mt-10">
        <h2 className="eyebrow mb-4">All {cat.name} guides</h2>
        {cat.posts.length === 0 ? (
          <p className="text-ink-dim">No articles in this section yet.</p>
        ) : (
          <div className="grid gap-x-12 md:grid-cols-2">
            {cat.posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
