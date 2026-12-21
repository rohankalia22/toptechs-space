import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { postPath, categoryPath } from "@/lib/utils";
import { LIVE_TOOLS, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true, category: { select: { slug: true } } },
    }),
    prisma.category.findMany({ select: { slug: true } }),
  ]);

  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/write-for-us`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/tools`, changeFrequency: "weekly", priority: 0.8 },
    // Only tools that are actually built — "soon" entries would be soft 404s.
    ...LIVE_TOOLS.map((t) => ({
      url: `${siteUrl}${toolPath(t.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...categories.map((c) => ({
      url: `${siteUrl}${categoryPath(c.slug)}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...posts.map((p) => ({
      url: `${siteUrl}${postPath(p)}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
