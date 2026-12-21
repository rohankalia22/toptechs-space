// Which buying guides lead the homepage, and in what order.
//
// The hero only features guides with products (they have a star atlas). It
// shows them in rounds of six: when the first six have rotated through, six
// different guides take over. Each request draws a fresh selection, so a
// returning reader sees a different mix, weighted toward guides that are new
// or popular. Within a round no two guides share a constellation (so never
// two audio guides, or two laptop guides, side by side in the same six), and
// neighbouring slides come from different categories where possible.

export const HERO_ROUND = 6;
const ROUNDS = 2;

export type HeroCandidate = {
  id: string;
  publishedAt: Date | null;
  views: number;
  /** category slug, so neighbouring slides differ */
  section: string | null;
  /** constellation abbreviation, the "product family" */
  family: string;
};

export function pickHeroGuides<T extends HeroCandidate>(cands: T[], rand: () => number = Math.random): T[] {
  if (cands.length === 0) return [];
  const total = Math.min(cands.length, HERO_ROUND * ROUNDS);
  const now = Date.now();

  // freshness fades over about three weeks; popularity is a 0-1 rank
  const byViews = [...cands].sort((a, b) => a.views - b.views);
  const weight = new Map(
    cands.map((c) => {
      const ageDays = c.publishedAt ? (now - c.publishedAt.getTime()) / 86_400_000 : 365;
      const pop = cands.length > 1 ? byViews.indexOf(c) / (cands.length - 1) : 0.5;
      return [c.id, 1 + 3 * Math.exp(-ageDays / 21) + 1.5 * pop];
    }),
  );

  const draw = (pool: T[]) => {
    let r = rand() * pool.reduce((sum, c) => sum + weight.get(c.id)!, 0);
    for (const c of pool) if ((r -= weight.get(c.id)!) <= 0) return c;
    return pool[pool.length - 1];
  };

  // A recent guide always opens, one of the three newest so the lead varies.
  const newest = [...cands]
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, 3);
  const out: T[] = [newest[Math.floor(rand() * newest.length)]];
  const left = new Set(cands.filter((c) => c !== out[0]));

  while (out.length < total) {
    const roundStart = out.length - (out.length % HERO_ROUND);
    const families = new Set(out.slice(roundStart).map((c) => c.family));
    const prev = out[out.length - 1];
    const pool = [...left];
    const pick =
      [
        pool.filter((c) => !families.has(c.family) && c.section !== prev.section),
        pool.filter((c) => !families.has(c.family)),
        pool,
      ].find((p) => p.length > 0) ?? pool;
    const c = draw(pick);
    out.push(c);
    left.delete(c);
  }
  return out;
}
