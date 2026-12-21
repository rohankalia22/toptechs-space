import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

// The AI assistants worth naming explicitly. The wildcard rule below already
// allows them, but several of these crawlers only read the block that names
// them, and an explicit Allow survives any future tightening of the wildcard.
// Split in two because the trade-off differs: the search crawlers send traffic
// and citations back, the training crawlers do not.
const AI_SEARCH_AGENTS = [
  "OAI-SearchBot", // powers ChatGPT search results and citations
  "ChatGPT-User", // fetches a page when a user asks ChatGPT to open it
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended", // Gemini grounding + AI Overviews
];

const AI_TRAINING_AGENTS = ["GPTBot", "ClaudeBot", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api"],
      },
      {
        userAgent: AI_SEARCH_AGENTS,
        allow: "/",
        disallow: ["/admin", "/api"],
      },
      {
        userAgent: AI_TRAINING_AGENTS,
        allow: "/",
        disallow: ["/admin", "/api"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
