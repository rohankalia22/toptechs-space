"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Editor from "@/components/admin/Editor";
import { slugify } from "@/lib/utils";
import {
  HERO_TEMPLATES,
  buildHeroPrompt,
  COVER_WIDTH,
  COVER_HEIGHT,
} from "@/lib/hero-prompts";

type Category = { id: string; name: string };
export type Faq = { q: string; a: string };

const IMAGE_PROVIDERS = [
  { id: "gemini", label: "Gemini — best quality (needs billing)" },
  { id: "cloudflare", label: "Cloudflare Flux (~2000/day)" },
  { id: "pollinations", label: "Pollinations — no key, instant" },
] as const;

export type PostFormData = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string | null;
  tags: string;
  featured: boolean;
  published: boolean;
  metaTitle: string;
  metaDesc: string;
  faqs: Faq[];
};

const emptyPost: PostFormData = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: null,
  categoryId: null,
  tags: "",
  featured: false,
  published: false,
  metaTitle: "",
  metaDesc: "",
  faqs: [],
};

export default function PostForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: PostFormData;
}) {
  const router = useRouter();
  const [post, setPost] = useState<PostFormData>(initial ?? emptyPost);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // AI cover-image generation
  const [genPrompt, setGenPrompt] = useState("");
  const [genTemplate, setGenTemplate] = useState(HERO_TEMPLATES[0].id);
  const [genProvider, setGenProvider] =
    useState<(typeof IMAGE_PROVIDERS)[number]["id"]>("gemini");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  function update<K extends keyof PostFormData>(key: K, value: PostFormData[K]) {
    setPost((p) => ({ ...p, [key]: value }));
  }

  function addFaq() {
    setPost((p) => ({ ...p, faqs: [...p.faqs, { q: "", a: "" }] }));
  }
  function updateFaq(i: number, field: "q" | "a", value: string) {
    setPost((p) => ({
      ...p,
      faqs: p.faqs.map((f, idx) => (idx === i ? { ...f, [field]: value } : f)),
    }));
  }
  function removeFaq(i: number) {
    setPost((p) => ({ ...p, faqs: p.faqs.filter((_, idx) => idx !== i) }));
  }

  async function uploadCover(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    if (!res.ok) {
      setError("Cover image upload failed.");
      return;
    }
    const { url } = await res.json();
    update("coverImage", url);
  }

  async function generateCover() {
    const subject = genPrompt.trim() || post.title.trim();
    if (!subject) {
      setGenError("Type a prompt (or a post title) first.");
      return;
    }
    const prompt = buildHeroPrompt(genTemplate, subject);
    setGenError(null);
    setGenerating(true);
    const res = await fetch("/api/admin/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        provider: genProvider,
        width: COVER_WIDTH,
        height: COVER_HEIGHT,
      }),
    });
    setGenerating(false);
    if (res.ok) {
      const { url } = await res.json();
      update("coverImage", url);
    } else {
      const data = await res.json().catch(() => ({}));
      setGenError(data.error || "Image generation failed.");
    }
  }

  async function save(publish?: boolean) {
    setError(null);
    if (!post.title.trim()) return setError("Title is required.");
    if (!post.excerpt.trim()) return setError("Excerpt is required — it appears on cards and in search results.");
    if (!post.content || post.content === "<p></p>") return setError("Article content is empty.");

    setSaving(true);
    const payload = {
      ...post,
      slug: post.slug || slugify(post.title),
      published: publish ?? post.published,
      faqs: post.faqs.filter((f) => f.q.trim() && f.a.trim()),
    };

    const res = await fetch(
      post.id ? `/api/admin/posts/${post.id}` : "/api/admin/posts",
      {
        method: post.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    setSaving(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to save post.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <input
          className="input text-2xl font-bold"
          placeholder="Post title"
          value={post.title}
          onChange={(e) => {
            update("title", e.target.value);
            if (!slugTouched) update("slug", slugify(e.target.value));
          }}
        />

        <div>
          <label className="mb-1.5 block text-sm text-ink-dim">
            URL slug <span className="text-xs">(toptechs.space/&lt;category&gt;/…)</span>
          </label>
          <input
            className="input font-mono text-sm"
            placeholder="url-slug"
            value={post.slug}
            onChange={(e) => {
              setSlugTouched(true);
              update("slug", slugify(e.target.value));
            }}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-ink-dim">
            Excerpt <span className="text-xs">(short summary shown on cards & Google)</span>
          </label>
          <textarea
            className="input min-h-20"
            placeholder="One or two sentences summarizing the article…"
            value={post.excerpt}
            onChange={(e) => update("excerpt", e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-ink-dim">Article content</label>
          <Editor content={post.content} onChange={(html) => update("content", html)} />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm text-ink-dim">
              FAQs{" "}
              <span className="text-xs">(shown as dropdowns + added to Google FAQ schema)</span>
            </label>
            <button type="button" onClick={addFaq} className="text-xs font-semibold text-orange hover:underline">
              + Add question
            </button>
          </div>
          {post.faqs.length === 0 ? (
            <p className="text-xs text-ink-dim">
              No FAQs yet. Add question &amp; answer pairs — they appear as an expandable FAQ
              section at the end of the article. Keep answers ~40–60 words.
            </p>
          ) : (
            <div className="space-y-3">
              {post.faqs.map((f, i) => (
                <div key={i} className="card space-y-2 p-4">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">Q{i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeFaq(i)}
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className="input"
                    placeholder="Question"
                    value={f.q}
                    onChange={(e) => updateFaq(i, "q", e.target.value)}
                  />
                  <textarea
                    className="input min-h-16"
                    placeholder="Answer (aim for 40–60 words)"
                    value={f.a}
                    onChange={(e) => updateFaq(i, "a", e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-5">
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-dim">Publish</h3>

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="flex flex-col gap-2">
            <button className="btn-primary justify-center" disabled={saving} onClick={() => save(true)}>
              {saving ? "Saving…" : post.published ? "Update" : "Publish now"}
            </button>
            <button className="btn-ghost justify-center" disabled={saving} onClick={() => save(false)}>
              Save as draft
            </button>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-dim">
            <input
              type="checkbox"
              checked={post.featured}
              onChange={(e) => update("featured", e.target.checked)}
            />
            Featured (shown in the hero section)
          </label>
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-dim">Details</h3>

          <div>
            <label className="mb-1.5 block text-sm text-ink-dim">Category</label>
            <select
              className="input"
              value={post.categoryId ?? ""}
              onChange={(e) => update("categoryId", e.target.value || null)}
            >
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-ink-dim">
              Tags <span className="text-xs">(comma separated)</span>
            </label>
            <input
              className="input"
              placeholder="ai, smartphones, review"
              value={post.tags}
              onChange={(e) => update("tags", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-ink-dim">Cover image</label>
            {post.coverImage ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.coverImage} alt="Cover" className="w-full rounded-lg border border-line" />
                <button
                  type="button"
                  className="text-xs text-danger hover:underline"
                  onClick={() => update("coverImage", null)}
                >
                  Remove image
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="block w-full text-sm text-ink-dim file:mr-3 file:border-0 file:bg-[rgba(255,74,28,0.15)] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-orange"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadCover(file);
                  }}
                />

                <div className="rounded-lg border border-line p-3 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-ink-dim">
                    ✨ Generate with AI
                  </p>
                  <textarea
                    className="input min-h-16 text-sm"
                    placeholder="Describe the image… (leave blank to use the post title)"
                    value={genPrompt}
                    onChange={(e) => setGenPrompt(e.target.value)}
                  />
                  <select
                    className="input text-sm"
                    value={genTemplate}
                    onChange={(e) => setGenTemplate(e.target.value)}
                  >
                    {HERO_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-ink-faint">
                    {HERO_TEMPLATES.find((t) => t.id === genTemplate)?.hint}
                  </p>
                  <select
                    className="input text-sm"
                    value={genProvider}
                    onChange={(e) =>
                      setGenProvider(
                        e.target.value as (typeof IMAGE_PROVIDERS)[number]["id"]
                      )
                    }
                  >
                    {IMAGE_PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-primary w-full justify-center"
                    disabled={generating}
                    onClick={generateCover}
                  >
                    {generating ? "Generating…" : "Generate image"}
                  </button>
                  {genError && <p className="text-xs text-danger">{genError}</p>}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-ink-dim">SEO (optional)</h3>
          <div>
            <label className="mb-1.5 block text-sm text-ink-dim">Meta title</label>
            <input
              className="input"
              placeholder="Defaults to post title"
              value={post.metaTitle}
              onChange={(e) => update("metaTitle", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-ink-dim">Meta description</label>
            <textarea
              className="input min-h-16"
              placeholder="Defaults to excerpt"
              value={post.metaDesc}
              onChange={(e) => update("metaDesc", e.target.value)}
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
