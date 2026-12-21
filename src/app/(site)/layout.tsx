import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TopBanner from "@/components/TopBanner";
import { prisma } from "@/lib/prisma";
import { postPath } from "@/lib/utils";
import { coverSprite } from "@/lib/cover-art";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, newest] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 4,
      select: {
        title: true,
        slug: true,
        category: { select: { name: true, slug: true } },
      },
    }),
  ]);

  // newest carries the "New" flag; the rest are labelled by section
  const bannerItems = newest.map((p, i) => ({
    href: postPath(p),
    title: p.title,
    label: i === 0 ? "New" : p.category?.name ?? "Guide",
  }));

  return (
    <>
      {/* Shared glow gradients and starfields for every animated cover */}
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: coverSprite() }} />
      <TopBanner items={bannerItems} />
      <Header categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
    </>
  );
}
