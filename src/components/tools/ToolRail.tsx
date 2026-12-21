import Link from "next/link";
import { TOOLS, DEVICE_LABEL, toolPath, type Tool } from "@/lib/tools";

function Glyph({ paths }: { paths: string[] }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** One card. Tools still in build are rendered as a div, never a dead link. */
export function ToolCard({ tool }: { tool: Tool }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <Glyph paths={tool.paths} />
        <span className="text-[0.66rem] uppercase tracking-[0.13em] text-ink-faint">
          {tool.status === "soon" ? "Building" : DEVICE_LABEL[tool.device]}
        </span>
      </div>
      <h3 className="font-display text-[1.15rem] font-bold leading-tight">{tool.name}</h3>
      <p className="text-[0.9rem] leading-snug text-ink-dim">{tool.blurb}</p>
    </>
  );

  return tool.status === "live" ? (
    <Link href={toolPath(tool.slug)} className="tool-card">
      {body}
    </Link>
  ) : (
    <div className="tool-card" data-soon="1">
      {body}
    </div>
  );
}

/**
 * "Other tests" rail shown at the bottom of every tool page. Live tools first
 * so the visitor always sees something they can actually use.
 */
export default function ToolRail({ exclude }: { exclude?: string }) {
  const others = TOOLS.filter((t) => t.slug !== exclude).sort((a, b) =>
    a.status === b.status ? 0 : a.status === "live" ? -1 : 1
  );

  return (
    <section className="mt-14 border-t border-ink pt-8">
      <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)]">More device tests</h2>
      <p className="mt-2 max-w-[58ch] text-[0.95rem] text-ink-dim">
        Every test runs in your browser — nothing is uploaded, and nothing to install.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
    </section>
  );
}
