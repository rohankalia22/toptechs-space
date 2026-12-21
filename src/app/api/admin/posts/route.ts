import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { serializeFaqs } from "@/lib/faqs";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

    let slug = slugify(String(body.slug || title));
    const existing = await prisma.post.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;

    const published = Boolean(body.published);

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        excerpt: String(body.excerpt ?? ""),
        content: String(body.content ?? ""),
        coverImage: body.coverImage || null,
        categoryId: body.categoryId || null,
        tags: String(body.tags ?? ""),
        faqs: serializeFaqs(body.faqs),
        featured: Boolean(body.featured),
        published,
        publishedAt: published ? new Date() : null,
        metaTitle: body.metaTitle || null,
        metaDesc: body.metaDesc || null,
      },
    });

    return NextResponse.json({ ok: true, id: post.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create post." }, { status: 500 });
  }
}
