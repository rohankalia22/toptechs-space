import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Images (covers, product shots, page screenshots) are served from public/media
  // since the Vercel Blob store hit its Hobby limits on 2026-11-15. A week of
  // browser caching keeps repeat visits fast without freezing files we may re-render.
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  async redirects() {
    return [
      // Old category slugs → new clean slugs (must precede the catch-all below).
      { source: "/category/laptops-pcs", destination: "/laptops", permanent: true },
      { source: "/category/smartphones", destination: "/phones", permanent: true },
      { source: "/category/artificial-intelligence", destination: "/ai", permanent: true },
      { source: "/category/how-to-guides", destination: "/how-to", permanent: true },
      // Any remaining /category/<slug> (e.g. gadgets, or new-slug links) → /<slug>.
      { source: "/category/:slug", destination: "/:slug", permanent: true },
      // Legacy blog index → home. Individual /blog/<slug> links are redirected
      // to /<category>/<slug> by the route handler at (site)/blog/[slug].
      { source: "/blog", destination: "/", permanent: true },
      // The brands page launched at /advertise on 2026-11-10 and moved the same day.
      { source: "/advertise", destination: "/write-for-us", permanent: true },
    ];
  },
};

export default nextConfig;
