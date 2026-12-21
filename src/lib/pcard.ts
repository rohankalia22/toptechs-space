import { AWARD_LABEL, type ProductPick } from "@/lib/award";
import { ctaLabel, storeLabel } from "@/lib/store";

const STAR =
  '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
  '<path d="M12 1.8l3.1 6.3 7 1-5 4.9 1.2 6.9L12 17.6 5.7 20.9 6.9 14l-5-4.9 7-1z"/></svg>';

const CLASS: Record<string, string> = {
  overall: "",
  pick: "",
  value: " is-value",
  premium: " is-premium",
  budget: " is-budget",
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function awardHtml(p: ProductPick): string {
  if (!p.award) return "";
  const label = p.awardLabel || AWARD_LABEL[p.award];
  return `<span class="award${CLASS[p.award] ?? ""}">${STAR}${esc(label)}</span>`;
}

function scoreHtml(p: ProductPick): string {
  if (typeof p.score !== "number") return "";
  const pct = Math.max(0, Math.min(100, (p.score / 10) * 100));
  const subs = (p.subs || [])
    .map(
      (s) =>
        `<div class="psub"><span class="psub-k">${esc(s.k)}</span>` +
        `<span class="pbar"><i style="width:${Math.max(0, Math.min(100, (s.v / 10) * 100))}%"></i></span>` +
        `<span class="psub-v">${s.v.toFixed(1)}</span></div>`
    )
    .join("");
  return (
    `<div class="pscore"><div class="pscore-top">` +
    `<span class="pscore-num">${p.score.toFixed(1)}</span><span class="pscore-of">/ 10</span></div>` +
    `<div class="pbar"><i style="width:${pct}%"></i></div>` +
    (subs ? `<div class="psubs">${subs}</div>` : "") +
    `</div>`
  );
}

/**
 * Render one product card. The image and link are reused from what the article
 * already contains, so a card adds no extra network weight — and the fixed
 * 1:1 shot keeps layout shift at zero.
 */
export function productCardHtml(p: ProductPick, isTop: boolean): string {
  const shot = p.image
    ? `<div class="pcard-shot"><img src="${esc(p.image)}" alt="${esc(p.name)}" width="760" height="760" loading="lazy" decoding="async" /></div>`
    : `<div class="pcard-shot"></div>`;

  const cta = p.url
    ? `<a class="pcard-cta" href="${esc(p.url)}" target="_blank" rel="nofollow noopener sponsored">${ctaLabel(p.url)} &rarr;</a>`
    : "";

  const price = p.price
    ? `<p class="pcard-price">${esc(p.price)}<small>${esc(storeLabel(p.url))}</small></p>`
    : "";

  return (
    `<div class="pcard${isTop ? " is-top" : ""}">` +
    shot +
    `<div class="pcard-body">` +
    awardHtml(p) +
    `<p class="pcard-name">${esc(p.name)}</p>` +
    (p.blurb ? `<p class="pcard-blurb">${esc(p.blurb)}</p>` : "") +
    scoreHtml(p) +
    price +
    cta +
    `</div></div>`
  );
}
