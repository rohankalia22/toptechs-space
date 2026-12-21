/** Canonical URL path for a category listing page: /<category-slug>. */
export function categoryPath(slug: string): string {
  return `/${slug}`;
}

/** Canonical URL path for a post: /<category-slug>/<post-slug>. */
export function postPath(post: {
  slug: string;
  category?: { slug: string } | null;
}): string {
  return `/${post.category?.slug ?? "uncategorized"}/${post.slug}`;
}

/**
 * Card-sized version of a post cover. The photo covers (Higgsfield `…-hf.jpg`
 * the self-made `…-cv.jpg` and the Flux `…-fx.jpg`, 1200x630, ~70 KB) each have a 640px WebP twin
 * (~15 KB) uploaded beside them; cards and list thumbnails use the twin, the
 * post header and og:image keep the full JPG. Other covers are returned unchanged.
 */
export function coverThumb(url: string): string;
export function coverThumb(url: string | null): string | null;
export function coverThumb(url: string | null): string | null {
  return url ? url.replace(/-(hf|cv|fx)\.jpg$/, "-$1-640.webp") : url;
}

/**
 * The tiny river thumbnail (132px wide). A scaled-down cover turns its
 * headline into unreadable specks, so photo covers get a text-free 16:10 crop
 * of the scene instead (covers/<slug>-hf-sm.webp or -cv-sm.webp, 320x200).
 */
export function coverSmall(url: string | null): string | null {
  return url ? url.replace(/-(hf|cv|fx)\.jpg$/, "-$1-sm.webp") : url;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function readingTime(html: string): number {
  const text = html.replace(/<[^>]*>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function stripHtml(html: string, maxLength = 160): string {
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > maxLength ? text.slice(0, maxLength - 1) + "…" : text;
}
