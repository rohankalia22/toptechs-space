import Link from "next/link";
import { nextTool, toolPath, type Tool } from "@/lib/tools";
import { ToolCard } from "@/components/tools/ToolRail";
import { TOOLS, LIVE_COUNT_WORD } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

/**
 * Shared shell for every tool page: breadcrumb, one H1, the AEO quick-answer
 * block, the tool itself, the written guide, a spec aside, the "next test"
 * hand-off and the JSON-LD.
 *
 * Server component — the only client JS on a tool page is the tool itself.
 */
export default function ToolLayout({
  tool,
  aside,
  children,
  guide,
}: {
  tool: Tool;
  /** Rows for the "About this test" box: [label, value]. */
  aside: [string, string][];
  /** The interactive tool. */
  children: React.ReactNode;
  /** The written guide, in .article-body markup. */
  guide: React.ReactNode;
}) {
  const url = `${siteUrl}${toolPath(tool.slug)}`;
  const next = nextTool(tool.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (runs in a web browser)",
        browserRequirements: "Requires JavaScript",
        description: tool.description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        isAccessibleForFree: true,
        publisher: { "@type": "Organization", name: "TopTechs", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Device Lab", item: `${siteUrl}/tools` },
          { "@type": "ListItem", position: 3, name: tool.name, item: url },
        ],
      },
    ],
  };

  const others = TOOLS.filter((t) => t.slug !== tool.slug).slice(0, 6);

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-5 text-[0.78rem] uppercase tracking-[0.12em] text-ink-faint"
      >
        <Link href="/tools" className="hover:text-orange">
          Device Lab
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-ink-dim">{tool.name}</span>
      </nav>

      <h1 className="max-w-[28ch] text-[clamp(2.1rem,5vw,3.4rem)] leading-[1]">{tool.h1}</h1>

      {/* AEO: self-contained answer, above the fold, before any explanation. */}
      <p className="mt-4 max-w-[64ch] text-[1.1rem] leading-relaxed text-ink-dim">
        {tool.quickAnswer}
      </p>

      <div className="mt-8">{children}</div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="article-body max-w-[68ch]">{guide}</div>

        <aside className="aside-box lg:sticky lg:top-28">
          <p className="eyebrow">About this test</p>
          <ul className="mt-3 list-none">
            {aside.map(([label, value]) => (
              <li key={label}>
                <b>{label}</b> {value}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.84rem] leading-relaxed text-ink-faint">
            Everything runs as client-side JavaScript in your own browser. No keystroke,
            image or audio is uploaded, logged or stored by TopTechs.
          </p>
        </aside>
      </div>

      {/* Guided hand-off: turns nine separate tools into one device check-up. */}
      <Link
        href={toolPath(next.slug)}
        className="mt-12 flex items-center justify-between gap-4 border border-line-strong bg-surface p-5 transition-colors hover:border-orange hover:bg-[var(--accent-soft)]"
      >
        <span>
          <span className="eyebrow">Next test</span>
          <span className="mt-1 block font-display text-[1.3rem] font-bold leading-tight">
            {next.name}
          </span>
          <span className="mt-1 block text-[0.9rem] text-ink-dim">{next.blurb}</span>
        </span>
        <span aria-hidden="true" className="text-[1.6rem] text-orange">
          →
        </span>
      </Link>

      <section className="mt-14 border-t border-ink pt-8">
        <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)]">More device tests</h2>
        <p className="mt-2 max-w-[58ch] text-[0.95rem] text-ink-dim first-letter:capitalize">
          {`${LIVE_COUNT_WORD} free browser tests for the hardware you own — or the second-hand device you're about to pay for.`}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
        <Link href="/tools" className="btn-ghost mt-6">
          All tests
        </Link>
      </section>
    </div>
  );
}
