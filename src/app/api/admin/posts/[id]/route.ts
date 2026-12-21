import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { serializeFaqs } from "@/lib/faqs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.excerpt !== undefined) data.excerpt = String(body.excerpt);
    if (body.content !== undefined) data.content = String(body.content);
    if (body.coverImage !== undefined) data.coverImage = body.coverImage || null;
    if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
    if (body.tags !== undefined) data.tags = String(body.tags);
    if (body.faqs !== undefined) data.faqs = serializeFaqs(body.faqs);
    if (body.featured !== undefined) data.featured = Boolean(body.featured);
    if (body.metaTitle !== undefined) data.metaTitle = body.metaTitle || null;
    if (body.metaDesc !== undefined) data.metaDesc = body.metaDesc || null;

    if (body.slug !== undefined) {
      const slug = slugify(String(body.slug));
      if (slug && slug !== post.slug) {
        const clash = await prisma.post.findUnique({ where: { slug } });
        if (clash && clash.id !== id) {
          return NextResponse.json({ error: "That URL slug is already in use." }, { status: 400 });
        }
        data.slug = slug;
      }
    }

    if (body.published !== undefined) {
      const published = Boolean(body.published);
      data.published = published;
      if (published && !post.publishedAt) data.publishedAt = new Date();
    }

    await prisma.post.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update post." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete post." }, { status: 500 });
  }
}
