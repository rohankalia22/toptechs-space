import type { ProductPick } from "@/lib/award";
import { productCardHtml } from "@/lib/pcard";

export type TocItem = { id: string; text: string };
export type Faq = { q: string; a: string };

const NAMED: Record<string, string> = {
  lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…",
  rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”",
  rarr: "→", larr: "←", times: "×", deg: "°",
  trade: "™", reg: "®", copy: "©", middot: "·",
  eacute: "é", bull: "•",
};

/**
 * Headings routinely carry entities — &#8377; for the rupee sign, &mdash; in
 * titles. Decoding only a handful of named ones left the rest raw, so the
 * table of contents rendered "under &#8377;10,000". Numeric entities are
 * decoded generically; &amp; goes last so "&amp;#8377;" cannot double-decode.
 */
function stripAndDecode(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED[name.toLowerCase()] ?? m)
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(s: string): string {
  return stripAndDecode(s)
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Server-side: inject stable `id` anchors into every <h2> (for the table of
 * contents + deep links), build the TOC list, and extract FAQ Q&A pairs from
 * <details><summary>…</summary>…</details> blocks (for FAQPage schema).
 */
const ARROW = "(?:&rarr;|&#8594;|→)";

/**
 * Swap the plain figure + "check price" link in each product section for a
 * single card. Done at render time from the stored pick list, so the article
 * HTML stays the one source of truth for copy and links.
 */
function injectCards(html: string, picks: ProductPick[]): string {
  if (!picks.length) return html;

  const byName = new Map(picks.map((p) => [p.name.toLowerCase(), p]));
  const topName = picks[0]?.name.toLowerCase();

  return html
    .split(/(?=<h[23][\s>])/i)
    .map((section) => {
      const head = section.match(/^<h[23][^>]*>([\s\S]*?)<\/h[23]>/i);
      if (!head) return section;

      const headingText = stripAndDecode(head[1]).toLowerCase();
      // A comparison table lists a thumbnail for every product, so matching on
      // images anywhere in the section made the table look like a product
      // section and earned it a card of its own. Match on prose only.
      const prose = section.replace(/<table[\s\S]*?<\/table>/gi, "");
      let pick: ProductPick | undefined;
      for (const [name, p] of byName) {
        if (headingText.includes(name) || (p.image && prose.includes(p.image))) {
          pick = p;
          break;
        }
      }
      if (!pick) return section;

      let out = section;

      // The card carries the picture, so the standalone figure goes.
      const figure = out.match(/<figure[\s\S]*?<\/figure>/i);
      const card = productCardHtml(pick, pick.name.toLowerCase() === topName);
      out = figure ? out.replace(figure[0], card) : out.replace(head[0], head[0] + card);

      // The card carries the button, so the old text links go too.
      out = out.replace(
        new RegExp(`\\s*<p>\\s*<a\\s[^>]*href="[^"]*"[^>]*>[^<]*[Cc]heck [^<]*</a>\\.?\\s*</p>`, "gi"),
        ""
      );
      out = out.replace(
        new RegExp(`\\s*${ARROW}\\s*<a\\s[^>]*href="[^"]*"[^>]*>[^<]*[Cc]heck [^<]*</a>\\.`, "gi"),
        ""
      );

      return out;
    })
    .join("");
}

/**
 * Flag the row naming the top pick so the comparison table shows the verdict
 * as well as the numbers.
 */
function markWinnerRow(html: string, picks: ProductPick[]): string {
  const top = picks[0]?.name;
  if (!top) return html;
  const needle = top.toLowerCase();
  let done = false;
  return html.replace(/<tr>([\s\S]*?)<\/tr>/gi, (m, inner) => {
    if (done) return m;
    if (!stripAndDecode(inner).toLowerCase().includes(needle)) return m;
    done = true;
    return `<tr class="is-win">${inner}</tr>`;
  });
}

export function processArticle(
  html: string,
  picks: ProductPick[] = []
): {
  html: string;
  toc: TocItem[];
  faqs: Faq[];
} {
  const toc: TocItem[] = [];
  const used = new Set<string>();

  const staged = markWinnerRow(injectCards(html, picks), picks);

  const withIds = staged.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner) => {
    const text = stripAndDecode(inner);
    let id = slugify(inner) || "section";
    const base = id;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  const faqs: Faq[] = [];
  const faqRe = /<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g;
  let m: RegExpExecArray | null;
  while ((m = faqRe.exec(html))) {
    const q = stripAndDecode(m[1]);
    const a = stripAndDecode(m[2]);
    if (q && a) faqs.push({ q, a });
  }

  return { html: withIds, toc, faqs };
}
