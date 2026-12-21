import { prisma } from "@/lib/prisma";
import { postPath } from "@/lib/utils";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

export const dynamic = "force-dynamic";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    take: 20,
    include: { category: { select: { slug: true } } },
  });

  const items = posts
    .map(
      (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${siteUrl}${postPath(p)}</link>
      <guid>${siteUrl}${postPath(p)}</guid>
      <description>${escapeXml(p.excerpt)}</description>
      <pubDate>${(p.publishedAt ?? p.createdAt).toUTCString()}</pubDate>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>TopTechs — Latest Tech News, Gadgets &amp; AI</title>
    <link>${siteUrl}</link>
    <description>Clear, honest coverage of the latest gadgets, smartphones, AI and technology.</description>
    <language>en</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
