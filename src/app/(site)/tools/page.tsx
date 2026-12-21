import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS, LIVE_TOOLS, GROUP_ORDER, GROUP_LABEL, toolPath } from "@/lib/tools";
import { ToolCard } from "@/components/tools/ToolRail";
import ToolsHero from "@/components/tools/ToolsHero";

/**
 * The order to check a second-hand device in — worst-to-spot faults first.
 * This is the page's most useful answer, so it gets its own section rather
 * than being buried in prose.
 */
const CHECK_ORDER = [
  "dead-pixel-test",
  "touch-screen-test",
  "keyboard-tester",
  "mic-test",
  "speaker-test",
  "screen-resolution",
] as const;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

export const metadata: Metadata = {
  title: "Free Online Device Tests — Keyboard, Screen, Mic & More",
  description: `${LIVE_TOOLS.length} free browser tests for your hardware: keyboard, mouse, controller, touch screen, dead pixels, refresh rate, microphone, speakers and webcam. Nothing uploaded.`,
  alternates: { canonical: `${siteUrl}/tools` },
  openGraph: {
    title: "Free Online Device Tests — TopTechs Device Lab",
    description: `${LIVE_TOOLS.length} free browser tests for your keyboard, controller, screen, mic, speakers and camera. Nothing to install.`,
    url: `${siteUrl}/tools`,
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "TopTechs Device Lab",
      url: `${siteUrl}/tools`,
      description: `${LIVE_TOOLS.length} free browser-based hardware tests: keyboard, mouse, gamepad, touch screen, dead pixel, refresh rate, screen info, microphone, speakers and webcam.`,
    },
    {
      "@type": "ItemList",
      name: "Free online device tests",
      numberOfItems: LIVE_TOOLS.length,
      itemListElement: LIVE_TOOLS.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.name,
        description: t.blurb,
        url: `${siteUrl}${toolPath(t.slug)}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Device Lab", item: `${siteUrl}/tools` },
      ],
    },
  ],
};

export default function ToolsHubPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ---- hero: fixed headline + auto-rotating tool carousel ---- */}
      <ToolsHero />

      <section className="mt-12">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 className="font-display text-[clamp(1.4rem,3vw,1.9rem)]">
            Buying a used phone or laptop? Run these five
          </h2>
          <span className="text-[0.75rem] uppercase tracking-[0.12em] text-ink-faint">
            About two minutes
          </span>
        </div>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHECK_ORDER.map((slug, i) => {
            const t = LIVE_TOOLS.find((x) => x.slug === slug);
            if (!t) return null;
            return (
              <li key={slug}>
                <Link href={toolPath(slug)} className="step-card">
                  <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="step-body">
                    <b>{t.name}</b>
                    <span>{t.blurb}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <dl className="stat-grid mt-12">
        <div className="stat-cell">
          <dt>Tests available</dt>
          <dd>{LIVE_TOOLS.length}</dd>
        </div>
        <div className="stat-cell">
          <dt>Downloads needed</dt>
          <dd>0</dd>
        </div>
        <div className="stat-cell">
          <dt>Data uploaded</dt>
          <dd>None</dd>
        </div>
        <div className="stat-cell">
          <dt>Cost</dt>
          <dd>Free</dd>
        </div>
      </dl>

      {/* ---- grouped index ---- */}
      {GROUP_ORDER.map((group) => {
        const inGroup = TOOLS.filter((t) => t.group === group);
        if (inGroup.length === 0) return null;
        return (
          <section key={group} className="mt-12">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2 className="font-display text-[clamp(1.4rem,3vw,1.9rem)]">
                {GROUP_LABEL[group]}
              </h2>
              <span className="text-[0.75rem] uppercase tracking-[0.12em] text-ink-faint">
                {inGroup.length} {inGroup.length === 1 ? "test" : "tests"}
              </span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {inGroup.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        );
      })}

      {/* ---- why ---- */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="article-body max-w-[68ch]">
          <h2>Why test hardware in a browser?</h2>
          <p>
            A browser already has controlled access to your keyboard, screen, camera and
            microphone — which is exactly what a hardware test needs. So none of these tests
            requires an app, an account or admin rights, and each one behaves the same on
            Windows, macOS, Android and iOS. There is nothing to uninstall afterwards.
          </p>

          <h2>The two-minute second-hand device check</h2>
          <p>
            India is now the world&apos;s third-largest market for used smartphones, and used
            handsets are growing faster than new ones. The biggest risk in that market is a
            fault you only discover after the money has changed hands — a dead key, a patch of
            dead pixels, a microphone that records silence, a corner of the screen that
            ignores your finger.
          </p>
          <p>
            The checklist at the top of this page is the order to work through: panel first,
            then touch, then the inputs and audio that liquid damage tends to take together.
            None of it takes more than two minutes, and it is the cheapest insurance available
            on a purchase worth tens of thousands of rupees.
          </p>
          <p>
            Buying a used controller instead? Drift is invisible in a shop demo, so the{" "}
            <Link href="/tools/gamepad-tester">gamepad tester</Link> and its stick drift meter
            are the two minutes that matter most there.
          </p>

          <h2>Is any of this data uploaded?</h2>
          <p>
            No. Every test here is client-side JavaScript: keystrokes, camera frames, audio and
            touch coordinates are processed on your device and discarded when you close the
            tab. Nothing is transmitted to TopTechs, and nothing is stored. The camera and
            microphone tests need your explicit permission, which your browser controls and you
            can revoke at any time from the padlock icon in the address bar.
          </p>
        </div>

        <aside className="aside-box lg:sticky lg:top-28">
          <p className="eyebrow">All tests</p>
          <ul className="mt-3 list-none">
            {LIVE_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link href={toolPath(t.slug)} className="text-ink hover:text-orange">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.84rem] leading-relaxed text-ink-faint">
            Buying rather than checking? Read our{" "}
            <Link href="/laptops">laptop</Link> and <Link href="/phones">phone</Link> buying
            guides.
          </p>
        </aside>
      </section>
    </div>
  );
}
