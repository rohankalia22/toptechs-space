import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

function extLink(path: string) {
  return `${siteUrl}${path}`;
}

export default async function SiteMapPage() {
  const [categories, posts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    }),
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, slug: true, published: true },
    }),
  ]);

  const staticPages = [
    { label: "Home", path: "/" },
    { label: "About Us", path: "/about" },
    { label: "Contact", path: "/contact" },
    { label: "Privacy Policy", path: "/privacy-policy" },
  ];

  const feeds = [
    { label: "Sitemap (Google)", path: "/sitemap.xml" },
    { label: "RSS Feed", path: "/rss.xml" },
    { label: "Robots.txt", path: "/robots.txt" },
  ];

  const adminTools = [
    { label: "Dashboard — all posts", href: "/admin" },
    { label: "Write a new post", href: "/admin/posts/new" },
    { label: "Manage categories", href: "/admin/categories" },
  ];

  return (
    <div>
      <div className="mb-8">
        <div className="eyebrow mb-2">Control Hub</div>
        <h1 className="font-display text-3xl font-extrabold uppercase">Site Map</h1>
        <p className="mt-2 max-w-xl text-sm text-ink-dim">
          Every page on TopTechs in one place. Open any public page in a new tab, or jump
          straight to an admin tool.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Admin tools */}
        <section className="card p-6">
          <div className="eyebrow mb-4">Admin &amp; Tools</div>
          <ul className="space-y-1">
            {adminTools.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="flex items-center justify-between border-b border-line py-2.5 text-sm transition-colors last:border-0 hover:text-orange"
                >
                  {t.label}
                  <span className="font-mono text-xs text-ink-dim">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Static public pages */}
        <section className="card p-6">
          <div className="eyebrow mb-4">Public Pages</div>
          <ul className="space-y-1">
            {staticPages.map((p) => (
              <li key={p.path}>
                <a
                  href={extLink(p.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between border-b border-line py-2.5 text-sm transition-colors last:border-0 hover:text-orange"
                >
                  {p.label}
                  <span className="font-mono text-xs text-ink-dim">{p.path} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Categories */}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="eyebrow">Category Pages ({categories.length})</div>
            <Link href="/admin/categories" className="font-mono text-xs uppercase text-ink-dim hover:text-orange">
              Manage
            </Link>
          </div>
          {categories.length === 0 ? (
            <p className="text-sm text-ink-dim">No categories yet.</p>
          ) : (
            <ul className="space-y-1">
              {categories.map((c) => (
                <li key={c.id}>
                  <a
                    href={extLink(`/category/${c.slug}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between border-b border-line py-2.5 text-sm transition-colors last:border-0 hover:text-orange"
                  >
                    {c.name}
                    <span className="font-mono text-xs text-ink-dim">{c._count.posts} posts ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Feeds & SEO */}
        <section className="card p-6">
          <div className="eyebrow mb-4">Feeds &amp; SEO</div>
          <ul className="space-y-1">
            {feeds.map((f) => (
              <li key={f.path}>
                <a
                  href={extLink(f.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between border-b border-line py-2.5 text-sm transition-colors last:border-0 hover:text-orange"
                >
                  {f.label}
                  <span className="font-mono text-xs text-ink-dim">{f.path} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* All articles */}
        <section className="card p-6 lg:col-span-2">
          <div className="eyebrow mb-4">Article Pages ({posts.length})</div>
          {posts.length === 0 ? (
            <p className="text-sm text-ink-dim">No articles yet.</p>
          ) : (
            <div className="grid gap-x-8 sm:grid-cols-2">
              {posts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 ${p.published ? "bg-orange" : "bg-ink-dim"}`}
                      title={p.published ? "Live" : "Draft"}
                    />
                    <span className="truncate">{p.title}</span>
                  </span>
                  <span className="flex shrink-0 gap-3 font-mono text-xs">
                    <Link href={`/admin/posts/${p.id}/edit`} className="text-orange hover:underline">
                      edit
                    </Link>
                    <a
                      href={extLink(`/blog/${p.slug}`)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink-dim hover:text-orange"
                    >
                      {p.published ? "view" : "preview"}
                    </a>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
