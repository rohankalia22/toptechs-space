import type { Metadata } from "next";
import { Fraunces, Newsreader } from "next/font/google";
import "./globals.css";
import SpaceBackground from "@/components/SpaceBackground";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";

// Display face. SOFT + WONK are Fraunces' own axes — WONK switches in the
// wonky serifs, SOFT rounds the terminals; both are animated on hover.
const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

// Reading face — Newsreader is drawn for on-screen body text.
const newsreader = Newsreader({
  variable: "--font-body",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TopTechs — Latest Tech News, Gadgets & AI",
    template: "%s | TopTechs",
  },
  description:
    "TopTechs covers the latest tech gadgets, smartphones, AI tools and how-to guides — clear, honest and jargon-free.",
  openGraph: {
    siteName: "TopTechs",
    type: "website",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    google: "RmeqTSkvi1ReC8jOu37Gfr19qBeEL2IiX-2KyA3bPVI",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        {/* impact.com site ownership check (Lenovo India affiliate). Impact's
            snippet uses a `value` attribute rather than `content`. */}
        <meta name="impact-site-verification" {...{ value: "d96df790-0d77-4463-b419-1e6b4c381ac1" }} />
        {/* Marks that JS is available, before first paint. Scroll-reveal only
            hides content when this flag is present, so a no-JS visitor (or a
            crawler that skips scripts) always sees every section. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              `document.documentElement.classList.add('js');` +
              // Failsafe: if the reveal observer never boots (hydration error,
              // blocked bundle), drop the flag so nothing stays hidden.
              `setTimeout(function(){if(!window.__revealReady){document.documentElement.classList.remove('js')}},3000);`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SpaceBackground />
        {children}
      </body>
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      {process.env.NEXT_PUBLIC_CLARITY_ID && <Script id="ms-clarity" strategy="afterInteractive">
        {`(function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${process.env.NEXT_PUBLIC_CLARITY_ID}");`}
      </Script>}
    </html>
  );
}
