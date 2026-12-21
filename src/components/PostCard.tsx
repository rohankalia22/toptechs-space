import Link from "next/link";
import { formatDate, readingTime, postPath, categoryPath, coverThumb } from "@/lib/utils";
import { hasCover } from "@/lib/cover-art";
import CoverArt from "@/components/CoverArt";

type PostCardData = {
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  content: string;
  publishedAt: Date | null;
  category: { name: string; slug: string } | null;
};

export default function PostCard({ post }: { post: PostCardData }) {
  return (
    <article className="group flex flex-col border-b border-line py-7">
      <Link href={postPath(post)} className="plate mb-4 block aspect-[16/9]">
        {hasCover(post.slug) ? (
          <CoverArt slug={post.slug} title={post.title} />
        ) : post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverThumb(post.coverImage)}
            alt={post.title}
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-display text-3xl text-ink-faint">
            ✦
          </span>
        )}
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        {post.category && (
          <Link href={categoryPath(post.category.slug)} className="chip">
            {post.category.name}
          </Link>
        )}
        <span className="meta-line">{formatDate(post.publishedAt)}</span>
      </div>

      <h3 className="mt-2 text-[1.32rem] leading-[1.15]">
        <Link href={postPath(post)} className="sweep">
          {post.title}
        </Link>
      </h3>

      <p className="clamp-2 mt-2 text-[0.95rem] leading-relaxed text-ink-dim">
        {post.excerpt}
      </p>

      <span className="meta-line mt-auto pt-4">
        {readingTime(post.content)} min read
      </span>
    </article>
  );
}
