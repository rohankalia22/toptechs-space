export type AwardKind = "overall" | "value" | "premium" | "budget" | "pick";

export type ProductPick = {
  name: string;
  award?: AwardKind;
  awardLabel?: string;
  score?: number;
  subs?: { k: string; v: number }[];
  price?: string;
  url?: string;
  image?: string;
  blurb?: string;
};

export const AWARD_LABEL: Record<AwardKind, string> = {
  overall: "Best overall",
  value: "Best value",
  premium: "Premium pick",
  budget: "Budget pick",
  pick: "Our pick",
};

/**
 * Section headings already state what each product is best at
 * ("Best budget gaming laptop: Lenovo LOQ"), so the award can be read off the
 * heading rather than invented. Order matters: "best value" must beat the
 * looser "best" test.
 */
export function awardFromHeading(heading: string): AwardKind | undefined {
  const h = heading.toLowerCase();
  if (/\bbest (value|sound and battery value|value all-rounder)\b/.test(h) || /\bvalue\b/.test(h)) return "value";
  if (/\bbudget|cheapest|under ₹|ultra-budget\b/.test(h)) return "budget";
  if (/\bpremium|no-compromise|high-performance|flagship\b/.test(h)) return "premium";
  if (/\bbest .*\boverall\b|\boverall\b/.test(h)) return "overall";
  return undefined;
}

/**
 * Rank-derived score. A roundup is already an ordered argument — first place
 * is the best thing in it — so the position carries real information. Scores
 * sit in a tight 9.4–8.2 band because every product in these lists is one we
 * actually recommend; a 6/10 pick would not have made the article.
 */
export function scoreForRank(index: number, total: number): number {
  if (total <= 1) return 9.2;
  const top = 9.4;
  const bottom = 8.2;
  const s = top - ((top - bottom) * index) / (total - 1);
  return Math.round(s * 10) / 10;
}

export function parseProducts(raw: string | null | undefined): ProductPick[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((p) => p && typeof p === "object" && typeof p.name === "string");
  } catch {
    return [];
  }
}
