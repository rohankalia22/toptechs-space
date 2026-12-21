"use client";

import { useState } from "react";
import { BrandIcon } from "@/components/BrandIcons";

const AI = [
  { name: "ChatGPT", icon: "openai", build: (p: string) => `https://chatgpt.com/?q=${encodeURIComponent(p)}` },
  { name: "Perplexity", icon: "perplexity", build: (p: string) => `https://www.perplexity.ai/search?q=${encodeURIComponent(p)}` },
  { name: "Claude", icon: "claude", build: (p: string) => `https://claude.ai/new?q=${encodeURIComponent(p)}` },
];

export default function ArticleActions({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const prompt = `Read and summarize the key points of this article for me:\n"${title}"\n${url}`;
  const enc = encodeURIComponent;

  const share = [
    { name: "Facebook", icon: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "X", icon: "x", href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { name: "LinkedIn", icon: "linkedin", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  };

  const chip =
    "group flex flex-col items-center gap-2 outline-none";
  const dot =
    "flex h-12 w-12 items-center justify-center rounded-full border border-line text-ink-dim transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-orange group-hover:text-orange group-hover:bg-[rgba(255,74,28,0.08)]";
  const dotLabel = "font-mono text-[9px] uppercase tracking-wide text-ink-dim transition-colors group-hover:text-orange";
  const copyBtn =
    "mt-3 flex w-full items-center justify-center gap-1.5 text-xs text-ink-dim transition-colors hover:text-orange";

  return (
    <div className="rounded-xl border border-line bg-[rgba(255,255,255,0.02)] p-5">
      <div className="eyebrow mb-3">Summarize with AI</div>
      <div className="grid grid-cols-3 gap-2.5">
        {AI.map((a) => (
          <a key={a.name} href={a.build(prompt)} target="_blank" rel="noopener noreferrer" className={chip} title={`Summarize with ${a.name}`}>
            <span className={dot}><BrandIcon name={a.icon} size={20} /></span>
            <span className={dotLabel}>{a.name}</span>
          </a>
        ))}
      </div>
      <button type="button" onClick={() => copy(prompt, "prompt")} className={copyBtn}>
        <BrandIcon name="copy" size={13} />
        {copied === "prompt" ? "Copied!" : "Copy prompt"}
      </button>

      <div className="my-5 h-px bg-line" />

      <div className="eyebrow mb-3">Share this article</div>
      <div className="grid grid-cols-3 gap-2.5">
        {share.map((s) => (
          <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className={chip} title={`Share on ${s.name}`}>
            <span className={dot}><BrandIcon name={s.icon} size={19} /></span>
            <span className={dotLabel}>{s.name}</span>
          </a>
        ))}
      </div>
      <button type="button" onClick={() => copy(url, "link")} className={copyBtn}>
        <BrandIcon name="copy" size={13} />
        {copied === "link" ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
