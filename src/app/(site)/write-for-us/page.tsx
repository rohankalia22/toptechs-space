import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LIVE_TOOLS } from "@/lib/tools";
import { SEARCH_STATS, AUDIENCE_STATS } from "@/lib/site-stats";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const EMAIL = "spacetoptechs@gmail.com";

export const metadata: Metadata = {
  title: "Write for Us: Tech Guest Posts and Sponsored Posts",
  description:
    "Write for TopTechs or feature your tech product with a paid guest post or sponsored post. See our real Google and ChatGPT traffic, and email us for rates.",
  alternates: { canonical: `${siteUrl}/write-for-us` },
};

const fmt = (n: number) => n.toLocaleString("en-IN");

const mailto = (subject: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    "Hi TopTechs team,\n\nProduct or website:\nLink:\nWhat we'd like (sponsored feature / sponsored article / guest post):\nPreferred category or guide:\nTimeline:\n\nThanks,",
  )}`;

/** Weekly Google impressions as server-rendered SVG bars (no client JS). */
function WeeklyImpressionsChart() {
  const data = SEARCH_STATS.weekly;
  const W = 640;
  const H = 240;
  const pad = { l: 48, r: 8, t: 22, b: 30 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const max = 10000;
  const ticks = [0, 2500, 5000, 7500, 10000];
  const slot = plotW / data.length;
  const barW = slot - 10;
  const y = (v: number) => pad.t + plotH - (v / max) * plotH;
  const last = data.length - 1;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby="wk-title wk-desc"
      className="block h-auto w-full"
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <title id="wk-title">Google search impressions per week</title>
      <desc id="wk-desc">
        Weekly impressions from {data[0].from} to the week of {data[last].from}: from{" "}
        {fmt(data[0].impressions)} to {fmt(data[last].impressions)}.
      </desc>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-faint)">
            {t === 0 ? "0" : `${t / 1000}k`}
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const x = pad.l + i * slot + (slot - barW) / 2;
        const top = y(d.impressions);
        const h = pad.t + plotH - top;
        const r = Math.min(4, h);
        // rounded at the data end, square on the baseline
        const path = `M${x},${pad.t + plotH} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${pad.t + plotH} Z`;
        return (
          <g key={d.from}>
            <title>{`Week of ${d.from}: ${fmt(d.impressions)} impressions`}</title>
            <rect x={pad.l + i * slot} y={pad.t} width={slot} height={plotH} fill="transparent" />
            <path d={path} fill="var(--color-orange)" opacity={i === last ? 1 : 0.78} />
            {i % 2 === 0 && (
              <text x={x + barW / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--color-ink-faint)">
                {d.from}
              </text>
            )}
            {i === last && (
              <text x={x + barW / 2} y={top - 7} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-ink)">
                {fmt(d.impressions)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** First-visit sources as plain HTML bars; AI assistants marked in the label, not by colour alone. */
function SourcesBars() {
  const rows = AUDIENCE_STATS.firstVisitSources;
  const total = AUDIENCE_STATS.totalUsers;
  const max = Math.max(...rows.map((r) => r.users));
  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const pct = (r.users / total) * 100;
        return (
          <li key={r.name} className="grid grid-cols-[9.5rem_1fr_4.5rem] items-center gap-3 text-[0.92rem] sm:grid-cols-[12rem_1fr_5rem]">
            <span className="text-ink-dim">
              {r.name}
              {r.ai && <span className="ml-1.5 text-[0.7rem] uppercase tracking-[0.1em] text-orange">AI</span>}
            </span>
            <span className="relative block h-3 rounded-sm bg-[var(--color-line)]" aria-hidden="true">
              <span
                className="absolute inset-y-0 left-0 rounded-sm"
                style={{
                  width: `${Math.max(1.5, (r.users / max) * 100)}%`,
                  background: r.ai ? "var(--color-orange)" : "var(--color-ink-faint)",
                }}
              />
            </span>
            <span className="text-right tabular-nums text-ink">
              {fmt(r.users)} <span className="text-ink-faint">({pct < 1 ? "<1" : Math.round(pct)}%)</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

const BLOB = "/media/site/write-for-us";

// Real dashboard captures, cropped only to remove empty space. Re-take them
// whenever site-stats.ts is updated so the numbers keep matching.
const PROOF = [
  {
    src: `${BLOB}/gsc-performance-2026-11-07.webp`,
    w: 1200,
    h: 427,
    alt: "Google Search Console performance report for toptechs.space, 8 August to 7 November 2026: 129 clicks, 46.1k impressions, average position 40.7, with impressions rising from October",
    caption: "Google Search Console, Performance report for toptechs.space, 8 Aug to 7 Nov 2026.",
  },
  {
    src: `${BLOB}/ga4-first-user-source-2026-11-09.webp`,
    w: 1200,
    h: 939,
    alt: "Google Analytics 4 user acquisition report for TopTechs, 12 August to 9 November 2026: 1,107 total users; first user source direct 629, chatgpt.com 309, google 138, bing 8, perplexity 7",
    caption: "Google Analytics 4, User acquisition by first user source, 12 Aug to 9 Nov 2026. chatgpt.com is the second-largest source, ahead of Google.",
  },
  {
    src: `${BLOB}/clarity-sources-30d-2026-11-10.webp`,
    w: 1200,
    h: 583,
    alt: "Microsoft Clarity dashboard for TopTechs, last 30 days to 10 November 2026: traffic source ChatGPT 196 sessions, Google 109, Bing 5, Perplexity 7; performance score 87 out of 100 with LCP 2.2 s, INP 160 ms and CLS 0.003, all good",
    caption: "Microsoft Clarity, last 30 days to 10 Nov 2026. ChatGPT sent 196 sessions to Google's 109, and real-user page speed scores 87/100 with all three Core Web Vitals rated good.",
  },
  {
    src: `${BLOB}/clarity-ai-visibility-7d-2026-11-10.webp`,
    w: 1200,
    h: 697,
    alt: "Microsoft Clarity AI Visibility report for TopTechs, last 7 days to 10 November 2026: 213 citations across AI answers, 31.32% share of citations, 46 AI-referred sessions or 32.86% of all sessions",
    caption: "Microsoft Clarity, AI Visibility (data from Microsoft Copilot and partners), last 7 days to 10 Nov 2026. Our pages were cited 213 times in AI answers, and AI tools sent 32.86% of our sessions.",
  },
];

const OFFERS = [
  {
    name: "Sponsored product feature",
    body: "Your product added to a relevant buying guide in its own box, with its key specs, price and a link to buy. It sits alongside our ranked picks with its own specs, price and buy link.",
    subject: "Sponsored product feature enquiry",
  },
  {
    name: "Sponsored article",
    body: "A full article about your product: what it is, who it suits, and how its specs and price compare with rivals sold in India. We write it from your spec sheet and official listings, and you check the facts before it goes live.",
    subject: "Sponsored article enquiry",
  },
  {
    name: "Guest post",
    body: "You send an original, useful article for Indian tech buyers and we edit it to our style. It can carry up to two links to your site.",
    subject: "Guest post enquiry",
  },
];

const RULES = [
  "Your link is published exactly like this: <a href=\"https://yoursite.com/your-page\">your anchor text</a> — no rel attribute, no nofollow, no sponsored. A plain dofollow link that stays live permanently.",
  "Our ranked picks and \"best for\" labels are not for sale. Paying for a feature does not move a product up our lists.",
  "We only publish facts we can check against a maker's spec sheet or an official listing, and we never say we tested a product we have not used.",
  "We can turn down a product or an article that does not suit our readers.",
];

const FAQS = [
  {
    q: "Is a product feature or guest post free?",
    a: "No. Every sponsored feature, sponsored article and guest post is paid. Email us with what you have in mind and we will reply with our current rates.",
  },
  {
    q: "Can you rank my product as the best?",
    a: "No. Our rankings come from specs, prices and owner ratings, and they are not for sale. A sponsored product appears in its own labelled box or article.",
  },
  {
    q: "How soon can you publish?",
    a: "Most pieces go live within one working day of us agreeing the brief and receiving your spec sheet or draft. Larger comparison articles can take two to three days.",
  },
  {
    q: "Can I see proof of these numbers?",
    a: "Yes. The screenshots on this page are unedited captures from our Google Search Console, Google Analytics and Microsoft Clarity. Ask in your email and we will send fresh ones for any date range you want.",
  },
  {
    q: "How quickly do you reply?",
    a: "Usually within 1 to 2 business days.",
  },
];

export default async function AdvertisePage() {
  const guides = await prisma.post.count({ where: { published: true } });
  const weekly = SEARCH_STATS.weekly;
  const low = Math.min(...weekly.slice(4).map((w) => w.impressions));
  const lowWeek = weekly.find((w) => w.impressions === low)!;
  const now = weekly[weekly.length - 1];
  const growth = Math.floor(now.impressions / low);
  const aiUsers = AUDIENCE_STATS.firstVisitSources.filter((s) => s.ai).reduce((a, s) => a + s.users, 0);
  const aiShare = Math.round((aiUsers / AUDIENCE_STATS.totalUsers) * 100);
  const chatgpt = AUDIENCE_STATS.firstVisitSources.find((s) => s.name === "ChatGPT")!.users;
  const google = AUDIENCE_STATS.firstVisitSources.find((s) => s.name === "Google Search")!.users;

  const tiles = [
    { big: `${fmt(Math.floor(SEARCH_STATS.impressions / 1000) * 1000)}+`, label: "Google search impressions in 90 days" },
    { big: `${growth}×`, label: `weekly impressions since the week of ${lowWeek.from} (${fmt(low)} to ${fmt(now.impressions)})` },
    { big: fmt(AUDIENCE_STATS.newUsers), label: "new readers in 90 days" },
    { big: `${aiShare}%`, label: "of new readers first arrived from AI assistants such as ChatGPT" },
    { big: `${Math.round(SEARCH_STATS.indiaShare * 100)}%`, label: "of our Google impressions come from India" },
    { big: String(guides), label: `buying guides and how-tos, plus ${LIVE_TOOLS.length} free device tests` },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="chip mb-4">Write for us</p>
      <h1 className="max-w-[22ch] text-3xl font-bold sm:text-5xl">
        Write for us, or put your tech product in front of Indian buyers
      </h1>
      <p className="mt-5 max-w-[60ch] text-[1.05rem] leading-relaxed text-ink-dim">
        TopTechs publishes buying guides for people in India who are comparing laptops, phones,
        gadgets and home appliances before they buy. Brands can reach them with a sponsored
        product feature, a sponsored article or a guest post.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={mailto("Advertising enquiry")} className="btn-primary">
          Email us for rates
        </a>
        <a href="#audience" className="btn-ghost">
          See our audience
        </a>
      </div>

      {/* ---- audience ---- */}
      <section id="audience" className="mt-16 scroll-mt-24" aria-labelledby="audience-h">
        <h2 id="audience-h" className="text-2xl font-bold sm:text-3xl">Our audience, in real numbers</h2>
        <p className="mt-2 max-w-[62ch] text-ink-dim">
          These are our own figures from Google Search Console and Google Analytics. We are a young
          site and growing fast, and we would rather show you the real numbers than round them up.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((t) => (
            <div key={t.label} className="bg-bg p-5">
              <div className="font-display text-[2.2rem] font-bold leading-none tracking-[-0.02em] text-ink">{t.big}</div>
              <div className="mt-2 text-[0.9rem] leading-snug text-ink-dim">{t.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
          <figure className="card rounded-xl border border-line p-5 sm:p-6">
            <figcaption>
              <h3 className="text-lg font-bold">Google search impressions per week</h3>
              <p className="mt-1 text-[0.85rem] text-ink-faint">
                {SEARCH_STATS.source}, {SEARCH_STATS.range}. Hover a bar for the exact number.
              </p>
            </figcaption>
            <div className="mt-4">
              <WeeklyImpressionsChart />
            </div>
            <details className="mt-3 text-[0.85rem] text-ink-dim">
              <summary className="cursor-pointer text-ink-faint">Show the numbers</summary>
              <table className="mt-2 w-full text-left tabular-nums">
                <thead>
                  <tr className="text-ink-faint">
                    <th className="py-1 font-normal">Week starting</th>
                    <th className="py-1 text-right font-normal">Impressions</th>
                  </tr>
                </thead>
                <tbody>
                  {weekly.map((w) => (
                    <tr key={w.from} className="border-t border-line">
                      <td className="py-1">{w.from}</td>
                      <td className="py-1 text-right">{fmt(w.impressions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </figure>

          <figure className="card rounded-xl border border-line p-5 sm:p-6">
            <figcaption>
              <h3 className="text-lg font-bold">Where new readers come from</h3>
              <p className="mt-1 text-[0.85rem] text-ink-faint">
                Source of each reader&apos;s first visit. {AUDIENCE_STATS.source}, {AUDIENCE_STATS.range}.
              </p>
            </figcaption>
            <div className="mt-5">
              <SourcesBars />
            </div>
            <p className="mt-5 text-[0.88rem] leading-relaxed text-ink-dim">
              ChatGPT sent {fmt(chatgpt)} first-time readers in this period, more than Google
              Search ({fmt(google)}). Counting every visit, not just the first, ChatGPT referred{" "}
              {fmt(AUDIENCE_STATS.chatgptSessions)} sessions. These readers clicked links to our
              guides inside ChatGPT answers.
            </p>
          </figure>
        </div>

        <div className="mt-12">
          <h3 className="text-xl font-bold sm:text-2xl">The real screenshots</h3>
          <p className="mt-2 max-w-[62ch] text-ink-dim">
            Unedited captures from our own Google Search Console, Google Analytics and Microsoft
            Clarity dashboards. The first two cover the same dates as the figures above; each
            caption gives its own date range.
          </p>
          <div className="mt-6 space-y-8">
            {PROOF.map((s) => (
              <figure key={s.src}>
                <a href={s.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-xl border border-line bg-white">
                  <img
                    src={s.src}
                    alt={s.alt}
                    width={s.w}
                    height={s.h}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </a>
                <figcaption className="mt-2 text-[0.85rem] text-ink-faint">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---- offers ---- */}
      <section className="mt-16" aria-labelledby="offers-h">
        <h2 id="offers-h" className="text-2xl font-bold sm:text-3xl">What you can book</h2>
        <p className="mt-2 max-w-[62ch] text-ink-dim">
          All three options are paid. Rates depend on the format and the category, so email us and
          we will send current prices and open slots.
        </p>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {OFFERS.map((o) => (
            <div key={o.name} className="card rounded-xl border border-line flex flex-col p-6">
              <h3 className="text-lg font-bold">{o.name}</h3>
              <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ink-dim">{o.body}</p>
              <p className="mt-4 text-[0.8rem] uppercase tracking-[0.1em] text-ink-faint">Paid · rates by email</p>
              <a href={mailto(o.subject)} className="mt-3 text-[0.95rem] text-orange hover:underline">
                Ask about rates →
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ---- rules ---- */}
      <section className="mt-16" aria-labelledby="rules-h">
        <h2 id="rules-h" className="text-2xl font-bold sm:text-3xl">How we keep paid content honest</h2>
        <p className="mt-2 max-w-[62ch] text-ink-dim">
          Readers trust our guides because we tell them what is paid. That trust is what you are
          buying, so we protect it.
        </p>
        <ul className="mt-6 space-y-3">
          {RULES.map((r) => (
            <li key={r} className="flex gap-3 text-[0.98rem] leading-relaxed text-ink-dim">
              <span className="mt-[0.55rem] h-1.5 w-1.5 flex-none rounded-full bg-[var(--color-orange)]" aria-hidden="true" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- process ---- */}
      <section className="mt-16" aria-labelledby="steps-h">
        <h2 id="steps-h" className="text-2xl font-bold sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            ["Email us", "Tell us your product or website, which option you want, the category it fits and your timeline. For a guest post, add two or three topic ideas."],
            ["Get rates and a slot", "We reply with our current rates, where your feature or article would appear, and a publishing date."],
            ["Review and go live", "We write or edit the piece, you check the facts, and we publish it and send you the live link."],
          ].map(([h, b], i) => (
            <li key={h} className="card rounded-xl border border-line p-6">
              <span className="font-display text-[1.6rem] font-bold text-orange">{i + 1}</span>
              <h3 className="mt-1 text-lg font-bold">{h}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-dim">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- contact ---- */}
      <section className="card rounded-xl border border-line mt-16 p-7 sm:p-9" aria-labelledby="contact-h">
        <h2 id="contact-h" className="text-2xl font-bold">Email us for rates</h2>
        <p className="mt-2 max-w-[60ch] text-ink-dim">
          Write to us at <a href={mailto("Advertising enquiry")} className="text-orange hover:underline">{EMAIL}</a>{" "}
          with your product or website and the option you want. We usually reply within 1 to 2
          business days.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={mailto("Sponsored post enquiry")} className="btn-primary">
            Sponsored post enquiry
          </a>
          <a href={mailto("Guest post enquiry")} className="btn-ghost">
            Guest post enquiry
          </a>
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section className="mt-16" aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-2xl font-bold sm:text-3xl">Questions brands ask</h2>
        <div className="mt-6 divide-y divide-[var(--color-line)] border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none text-[1.02rem] font-semibold text-ink">
                {f.q}
              </summary>
              <p className="mt-2 max-w-[70ch] text-[0.95rem] leading-relaxed text-ink-dim">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-[0.85rem] text-ink-faint">
          Figures: {SEARCH_STATS.source} ({SEARCH_STATS.range}) and {AUDIENCE_STATS.source} (
          {AUDIENCE_STATS.range}). See also our <Link href="/about" className="text-ink-dim hover:text-orange">editorial approach</Link>{" "}
          and <Link href="/privacy-policy" className="text-ink-dim hover:text-orange">affiliate disclosure</Link>.
        </p>
      </section>
    </div>
  );
}
