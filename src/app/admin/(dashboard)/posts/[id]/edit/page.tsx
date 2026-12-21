import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PostForm from "@/components/admin/PostForm";
import { parseFaqs } from "@/lib/faqs";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, categories] = await Promise.all([
    prisma.post.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!post) notFound();

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold">Edit post</h1>
      <PostForm
        categories={categories}
        initial={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          categoryId: post.categoryId,
          tags: post.tags,
          featured: post.featured,
          published: post.published,
          metaTitle: post.metaTitle ?? "",
          metaDesc: post.metaDesc ?? "",
          faqs: parseFaqs(post.faqs),
        }}
      />
    </div>
  );
}
