"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Cat = { id: string; name: string; slug: string; description: string | null; postCount: number };

export default function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setBusy(false);
    if (res.ok) {
      setName("");
      setDescription("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to add category.");
    }
  }

  async function remove(cat: Cat) {
    if (cat.postCount > 0 && !confirm(`"${cat.name}" has ${cat.postCount} post(s). They will be left uncategorized. Delete anyway?`)) {
      return;
    }
    await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-dim">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Posts</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-ink-dim">/{c.slug}</td>
                <td className="px-4 py-3 text-ink-dim">{c.postCount}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(c)} className="text-xs text-danger hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-ink-dim">
                  No categories yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <form onSubmit={addCategory} className="card h-fit space-y-4 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-dim">Add category</h3>
        <div>
          <label className="mb-1.5 block text-sm text-ink-dim">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-ink-dim">Description (optional)</label>
          <textarea
            className="input min-h-16"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button type="submit" className="btn-primary w-full justify-center" disabled={busy}>
          {busy ? "Adding…" : "Add category"}
        </button>
      </form>
    </div>
  );
}
