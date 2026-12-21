import Link from "next/link";
import { AUTHOR } from "@/lib/author";

/**
 * Byline block shown under every article. This is the site's main E-E-A-T
 * signal: a named, credentialed human rather than a faceless brand.
 * `AUTHOR.image` is empty for now, so we render initials at the same size —
 * fixed dimensions either way, so swapping the photo in causes no layout shift.
 */
export default function AuthorBox() {
  return (
    <section className="mt-14 border-t border-line pt-8">
      <div className="flex items-start gap-4 sm:gap-5">
        {AUTHOR.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={AUTHOR.image}
            alt={AUTHOR.name}
            width={72}
            height={72}
            loading="lazy"
            decoding="async"
            className="h-[72px] w-[72px] shrink-0 rounded-full border border-line object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border border-line bg-panel font-display text-[1.5rem] text-orange"
          >
            {AUTHOR.initials}
          </span>
        )}

        <div className="min-w-0">
          <p className="text-[0.72rem] uppercase tracking-[0.14em] text-ink-faint">
            Written by
          </p>
          <p className="mt-1 font-display text-[1.25rem] leading-tight">
            {AUTHOR.name}
          </p>
          <p className="text-[0.85rem] text-orange">{AUTHOR.role}</p>
          <p className="mt-2 max-w-[60ch] text-[0.92rem] leading-[1.55] text-ink-dim">
            {AUTHOR.bio}
          </p>
          <p className="mt-3 text-[0.85rem]">
            <Link href="/about" className="text-ink-dim underline hover:text-orange">
              More about TopTechs
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
