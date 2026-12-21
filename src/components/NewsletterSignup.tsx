"use client";

import { useEffect, useRef, useState } from "react";

export default function NewsletterSignup() {
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");
  const magnetRef = useRef<HTMLSpanElement | null>(null);

  // Magnetic pull on the submit button (pointer devices, motion allowed).
  useEffect(() => {
    const wrap = magnetRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const btn = wrap.firstElementChild as HTMLElement | null;
    if (!btn) return;

    const onMove = (e: MouseEvent) => {
      const r = wrap.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${dx * 0.2}px, ${dy * 0.28}px)`;
    };
    const onLeave = () => { btn.style.transform = "translate(0,0)"; };

    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);
    return () => {
      wrap.removeEventListener("mousemove", onMove);
      wrap.removeEventListener("mouseleave", onLeave);
    };
  }, [done]);

  if (done) {
    return (
      <p className="max-w-[460px] border border-line-strong px-4 py-3 text-[0.97rem] text-ink">
        Thanks — you&apos;re on the list. We&apos;ll email you when the next
        guide drops.
      </p>
    );
  }

  return (
    <form
      className="flex max-w-[460px] flex-col gap-2.5 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (email.trim()) setDone(true);
      }}
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        aria-label="Email address"
        className="input flex-1"
      />
      <span className="magnet" ref={magnetRef}>
        <button type="submit" className="btn-primary justify-center">
          Subscribe
        </button>
      </span>
    </form>
  );
}
