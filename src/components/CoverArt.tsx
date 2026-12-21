import { coverSvg } from "@/lib/cover-art";

/**
 * A post's animated cover, drawn inline from src/lib/cover-art.ts.
 * Renders nothing when the post has no cover spec, so callers keep their PNG
 * fallback. Server component: the drawing code never reaches the browser.
 */
export default function CoverArt({
  slug,
  title,
  variant = "full",
  className = "",
}: {
  slug: string;
  title: string;
  variant?: "full" | "compact";
  className?: string;
}) {
  const svg = coverSvg(slug, title, variant);
  if (!svg) return null;
  return (
    <span
      className={`tt-art ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
