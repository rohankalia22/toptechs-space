"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LogoutButton from "@/components/admin/LogoutButton";

const NAV = [
  { href: "/admin", label: "Posts" },
  { href: "/admin/posts/new", label: "New" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/pages", label: "Site Map" },
];

export default function AdminHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const linkClass = (href: string) =>
    `text-[0.86rem] transition-colors hover:text-orange ${
      pathname === href ? "text-orange" : "text-ink-dim"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-ink bg-bg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="font-display text-[1.25rem] font-bold tracking-[-0.03em]">
              Top<em className="font-normal italic text-orange">Techs</em>
            </span>
            <span className="border border-line px-1.5 py-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-ink-faint">
              Editorial desk
            </span>
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={linkClass(n.href)}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            target="_blank"
            className="hidden text-[0.86rem] text-ink-dim transition-colors hover:text-orange sm:block"
          >
            View Site ↗
          </Link>
          <div className="hidden md:block">
            <LogoutButton />
          </div>
          <button
            className="p-2 text-ink md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`py-2 ${linkClass(n.href)}`}
              onClick={() => setOpen(false)}
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/"
            target="_blank"
            className="py-2 text-[0.86rem] text-ink-dim hover:text-orange"
            onClick={() => setOpen(false)}
          >
            View Site ↗
          </Link>
          <div className="border-t border-line pt-3">
            <LogoutButton />
          </div>
        </nav>
      )}
    </header>
  );
}
