"use client";

import { useEffect } from "react";

/**
 * Cursor-proximity variable typography — the signature interaction of the
 * Broadsheet Celestial design. Each letter of a `[data-vf]` heading
 * interpolates Fraunces' `wght` and `SOFT` axes based on how near the
 * cursor is, easing in and out.
 *
 * Two things keep it cheap:
 *  - words are wrapped in nowrap boxes before splitting into letters, so
 *    line-breaking still happens at spaces (splitting raw text breaks words
 *    mid-word);
 *  - letter centres are measured once and re-measured on scroll/resize
 *    rather than every frame, which would force a layout per letter.
 */
export default function VariableHeadline() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (!CSS.supports("font-variation-settings", "'wght' 700")) return;

    const hosts = Array.from(document.querySelectorAll<HTMLElement>("[data-vf]"));
    if (hosts.length === 0) return;

    type Host = HTMLElement & {
      __letters?: NodeListOf<HTMLElement>;
      __f?: Float32Array;
      __cx?: Float32Array;
      __cy?: Float32Array;
      __top?: number;
      __bottom?: number;
    };

    const REST = "'wght' 700, 'SOFT' 0, 'WONK' 1";

    for (const host of hosts as Host[]) {
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);

      for (const node of nodes) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const chunk of node.nodeValue.split(/(\s+)/)) {
          if (!chunk) continue;
          if (/^\s+$/.test(chunk)) {
            frag.appendChild(document.createTextNode(chunk));
            continue;
          }
          const word = document.createElement("span");
          word.style.display = "inline-block";
          word.style.whiteSpace = "nowrap";
          for (const ch of chunk) {
            const s = document.createElement("span");
            s.className = "vf-l";
            s.textContent = ch;
            s.style.display = "inline-block";
            s.style.fontVariationSettings = REST;
            word.appendChild(s);
          }
          frag.appendChild(word);
        }
        node.parentNode?.replaceChild(frag, node);
      }

      host.__letters = host.querySelectorAll<HTMLElement>(".vf-l");
      host.__f = new Float32Array(host.__letters.length);
    }

    function measure() {
      for (const host of hosts as Host[]) {
        const ls = host.__letters;
        if (!ls) continue;
        const cx = new Float32Array(ls.length);
        const cy = new Float32Array(ls.length);
        for (let i = 0; i < ls.length; i++) {
          const r = ls[i].getBoundingClientRect();
          cx[i] = r.left + r.width / 2;
          cy[i] = r.top + r.height / 2;
        }
        host.__cx = cx;
        host.__cy = cy;
        const hr = host.getBoundingClientRect();
        host.__top = hr.top;
        host.__bottom = hr.bottom;
      }
    }

    measure();
    let mt: ReturnType<typeof setTimeout>;
    const remeasure = () => {
      clearTimeout(mt);
      mt = setTimeout(measure, 80);
    };
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", remeasure, { passive: true });
    document.fonts?.ready.then(measure);

    let mx = -99999;
    let my = -99999;
    let moved = false;
    let last = 0;
    let raf: number | null = null;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      moved = true;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!moved) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const a = 1 - Math.exp(-dt / 0.22);

      for (const host of hosts as Host[]) {
        const ls = host.__letters;
        const cx = host.__cx;
        const cy = host.__cy;
        const f = host.__f;
        if (!ls || !cx || !cy || !f) continue;
        if ((host.__bottom ?? 0) < -200 || (host.__top ?? 0) > window.innerHeight + 200) continue;

        for (let i = 0; i < ls.length; i++) {
          const dx = mx - cx[i];
          const dy = my - cy[i];
          const d = Math.sqrt(dx * dx + dy * dy);
          const target = d > 260 ? 0 : 1 - d / 260;
          const prev = f[i];
          const nf = prev + (target - prev) * a;
          f[i] = nf;
          if (nf < 0.004 && prev < 0.004) continue;
          ls[i].style.fontVariationSettings =
            `'wght' ${Math.round(700 + 200 * nf)}, 'SOFT' ${Math.round(nf * 60)}, 'WONK' 1`;
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      clearTimeout(mt);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", remeasure);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return null;
}
