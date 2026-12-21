import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PostsTable from "@/components/admin/PostsTable";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [posts, totalViews, publishedCount, draftCount] = await Promise.all([
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      include: { category: { select: { name: true } } },
    }),
    prisma.post.aggregate({ _sum: { views: true } }),
    prisma.post.count({ where: { published: true } }),
    prisma.post.count({ where: { published: false } }),
  ]);

  const stats = [
    { label: "Published", value: publishedCount },
    { label: "Drafts", value: draftCount },
    { label: "Total views", value: totalViews._sum.views ?? 0 },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Editorial desk</span>
          <h1 className="mt-1 text-[2.1rem]">Dashboard</h1>
        </div>
        <Link href="/admin/posts/new" className="btn-primary text-sm">
          + New post
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-line bg-surface p-5 transition-colors hover:border-orange">
            <div className="text-[0.74rem] uppercase tracking-[0.15em] text-ink-faint">
              {s.label}
            </div>
            <div className="mt-1.5 font-display text-[2rem] font-bold tabular-nums text-orange">
              {s.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4 mt-10">
        <span className="eyebrow">All posts</span>
      </div>
      <PostsTable
        posts={posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          published: p.published,
          featured: p.featured,
          views: p.views,
          publishedAt: p.publishedAt?.toISOString() ?? null,
          category: p.category?.name ?? null,
        }))}
      />
    </div>
  );
}
