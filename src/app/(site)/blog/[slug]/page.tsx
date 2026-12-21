import { notFound, permanentRedirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { postPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Legacy route. Posts now live at /<category>/<slug>. Permanently redirect
// any old /blog/<slug> link (indexed pages, shared links) to the new URL.
type Props = { params: Promise<{ slug: string }> };

export default async function LegacyBlogRedirect({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { category: { select: { slug: true } } },
  });
  if (!post) notFound();
  permanentRedirect(postPath(post));
}
