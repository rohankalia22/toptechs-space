export type ListedProduct = { name: string; url?: string; image?: string };

const SHOP_HOST =
  /^https:\/\/(?:www\.amazon\.in|link\.amazon|www\.flipkart\.com|www\.amazon\.com|www\.mi\.com|ring\.com|www\.wyze\.com|linkinr\.com|lenovo-in\.zlvv\.net)/;

function decode(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Turn a section heading into a bare product name.
 * Handles both house styles: "1. Sony WH-1000XM6 — best overall" and
 * "Best budget smartwatch overall: Amazfit Active 2".
 */
function nameFromHeading(heading: string): string {
  let n = decode(heading).replace(/^\d+[.)]\s*/, "");
  if (/^best\b/i.test(n) && n.includes(":")) n = n.slice(n.indexOf(":") + 1).trim();
  n = n.split(/\s+[—–]\s+|\s+-\s+/)[0].trim();
  return n;
}

/**
 * Alt text is written as "<product> <descriptor>", so trimming the trailing
 * descriptor words leaves a usable name when the heading is a budget band
 * ("Best laptop for students under ₹30,000") rather than a product.
 */
function nameFromAlt(alt: string): string {
  return decode(alt)
    .replace(
      /\s+(wireless|vertical ergonomic|slim wireless|ergonomic|gaming|thin gaming|high performance gaming|flagship gaming|budget gaming|student|desert air|personal air|tower air|smart|budget|streaming)?\s*(mouse|laptop|cooler|smartphone|phone|monitor|microphone|keyboard and mouse|device|speaker|headphones)\b.*$/i,
      ""
    )
    .trim();
}

/**
 * Pull the ranked products out of a roundup so the page can emit ItemList
 * schema. A section counts as a product only when it has BOTH a picture and a
 * link to a shop — that filters out comparison tables and how-to steps.
 */
export function extractProducts(html: string): ListedProduct[] {
  const out: ListedProduct[] = [];
  const seen = new Set<string>();

  for (const rawSection of html.split(/(?=<h[23][\s>])/i)) {
    const head = rawSection.match(/^<h[23][^>]*>([\s\S]*?)<\/h[23]>/i);
    if (!head) continue;

    // A comparison table carries a thumbnail and a shop link for every row,
    // which otherwise makes the table's own section look like a product and
    // steals position 1 in the list. Judge the section on its prose only.
    const section = rawSection.replace(/<table[\s\S]*?<\/table>/gi, "");

    const img = section.match(/<img\s[^>]*src="([^"]+)"[^>]*>/i);
    if (!img) continue;
    const alt = (img[0].match(/alt="([^"]*)"/i) || [])[1] || "";

    const link = [...section.matchAll(/<a\s[^>]*href="([^"]+)"/gi)]
      .map((m) => m[1])
      .find((h) => SHOP_HOST.test(h));
    if (!link) continue;

    let name = nameFromHeading(head[1]);
    // A heading that is still a category ("Best laptop under ₹30,000") is not a
    // product name — fall back to the image's alt text, which always is one.
    if (!name || /^best\b/i.test(name) || name.length > 60) name = nameFromAlt(alt) || name;
    if (!name) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({ name, url: link, image: img[1] });
  }

  return out;
}
