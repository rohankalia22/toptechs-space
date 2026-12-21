import Link from "next/link";
import { categoryPath } from "@/lib/utils";

type Cat = { name: string; slug: string };

export default function Footer({ categories }: { categories: Cat[] }) {
  return (
    <footer className="border-t border-ink">
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-[1.5rem] font-bold tracking-[-0.032em]"
            >
              Top<em className="not-italic font-normal italic text-orange">Techs</em>
              <span className="orb" aria-hidden="true">
                <i />
                <b />
              </span>
            </Link>
            <p className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-ink-dim">
              Independent tech reviews and buying guides — clear, honest and
              jargon-free.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Sections
            </h2>
            <ul className="space-y-0.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={categoryPath(c.slug)}
                    className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              TopTechs
            </h2>
            <ul className="space-y-0.5">
              <li><Link href="/about" className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange">About</Link></li>
              <li><Link href="/contact" className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange">Contact</Link></li>
              <li><Link href="/write-for-us" className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange">Write for us</Link></li>
              <li><Link href="/privacy-policy" className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange">Privacy &amp; Affiliate Disclosure</Link></li>
              <li><Link href="/rss.xml" className="block py-1 text-[0.95rem] text-ink-dim transition-colors hover:text-orange">RSS Feed</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-[0.8rem] text-ink-faint sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} TopTechs.space</span>
          <span>As an Amazon Associate we earn from qualifying purchases.</span>
        </div>
      </div>
    </footer>
  );
}
