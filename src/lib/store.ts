// Which shop a product link opens, for the small store label on product cards.
// INRDeals links (linkinr.com) carry the real shop page in their `url` parameter.
const STORES: [string, string][] = [
  ["amazon.in", "Amazon.in"],
  ["flipkart.com", "Flipkart"],
  ["gonoise.com", "Noise"],
  ["mivi.in", "Mivi"],
  ["instax.in", "Instax"],
  ["cashify.in", "Cashify"],
  ["livpuresmart.com", "Livpure Smart"],
  ["lenovo.com", "Lenovo"],
  ["agarolifestyle.com", "Agaro"],
];

// Stores whose affiliate link can only open the store front, never a product page.
const STORE_FRONT_ONLY = new Set(["Cashify"]);

/** Button text for a buy link: honest about links that open a store front. */
export function ctaLabel(url?: string): string {
  const s = storeLabel(url);
  return STORE_FRONT_ONLY.has(s) ? `See ${s} store` : "Check price";
}

export function storeLabel(url?: string): string {
  if (!url) return "Amazon.in";
  let host: string;
  try {
    const u = new URL(url);
    host = u.hostname;
    // Affiliate redirectors carry the real shop page in a parameter:
    // INRDeals (linkinr.com) uses `url`, impact.com links (e.g. lenovo-in.zlvv.net) use `u`.
    if (host === "linkinr.com" || host.endsWith(".linkinr.com")) {
      const inner = u.searchParams.get("url");
      if (inner) host = new URL(inner).hostname;
    } else if (host.endsWith(".zlvv.net")) {
      const inner = u.searchParams.get("u");
      host = inner ? new URL(inner).hostname : host.startsWith("lenovo") ? "lenovo.com" : host;
    }
  } catch {
    return "Amazon.in";
  }
  host = host.replace(/^www\./, "");
  for (const [domain, name] of STORES) {
    if (host === domain || host.endsWith("." + domain)) return name;
  }
  return host;
}
