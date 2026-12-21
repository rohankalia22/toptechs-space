"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type Row = {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  featured: boolean;
  views: number;
  publishedAt: string | null;
  category: string | null;
};

type Filter = "all" | "published" | "draft";

export default function PostsTable({ posts }: { posts: Row[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (filter === "published" && !p.published) return false;
      if (filter === "draft" && p.published) return false;
      if (query && !`${p.title} ${p.category ?? ""}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [posts, filter, query]);

  async function togglePublish(post: Row) {
    setBusy(post.id);
    await fetch(`/api/admin/posts/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !post.published }),
    });
    setBusy(null);
    router.refresh();
  }

  async function remove(post: Row) {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setBusy(post.id);
    await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
    setBusy(null);
    router.refresh();
  }

  const tab = (f: Filter, label: string) =>
    `px-3 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors ${
      filter === f ? "bg-orange text-[color:var(--color-bg)]" : "text-ink-dim hover:text-orange"
    }`;

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex border border-line">
          <button className={tab("all", "All")} onClick={() => setFilter("all")}>
            All ({posts.length})
          </button>
          <button className={tab("published", "Published")} onClick={() => setFilter("published")}>
            Live
          </button>
          <button className={tab("draft", "Drafts")} onClick={() => setFilter("draft")}>
            Drafts
          </button>
        </div>
        <input
          className="input max-w-xs"
          placeholder="Search posts…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-ink-dim">
          {posts.length === 0 ? (
            <>
              No posts yet.{" "}
              <Link href="/admin/posts/new" className="text-orange underline">
                Write your first post
              </Link>
            </>
          ) : (
            "No posts match your search."
          )}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-xs uppercase tracking-wider text-ink-dim">
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.title}</div>
                    <div className="font-mono text-xs text-ink-dim">/{p.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-ink-dim">{p.category ?? "—"}</td>
                  <td className="px-4 py-3">
                    {p.published ? (
                      <span className="bg-[rgba(255,74,28,0.12)] px-2.5 py-1 font-mono text-xs font-semibold uppercase text-orange">
                        Live
                      </span>
                    ) : (
                      <span className="bg-[rgba(168,164,156,0.12)] px-2.5 py-1 font-mono text-xs font-semibold uppercase text-ink-dim">
                        Draft
                      </span>
                    )}
                    {p.featured && (
                      <span className="ml-2 border border-line px-2.5 py-1 font-mono text-xs font-semibold uppercase text-ink-dim">
                        ★
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-dim">{p.views}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3 text-xs">
                      <button
                        onClick={() => togglePublish(p)}
                        disabled={busy === p.id}
                        className="text-ink-dim transition-colors hover:text-orange disabled:opacity-50"
                      >
                        {p.published ? "Unpublish" : "Publish"}
                      </button>
                      <Link href={`/admin/posts/${p.id}/edit`} className="text-orange hover:underline">
                        Edit
                      </Link>
                      <Link
                        href={`/blog/${p.slug}`}
                        target="_blank"
                        className="text-ink-dim hover:text-orange"
                      >
                        {p.published ? "View" : "Preview"}
                      </Link>
                      <button
                        onClick={() => remove(p)}
                        disabled={busy === p.id}
                        className="text-danger hover:underline disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
