import type { Metadata } from "next";
import { AUTHOR } from "@/lib/author";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "TopTechs is a technology blog covering gadgets, smartphones, AI and how-to guides — clear, honest and jargon-free.",
  alternates: { canonical: `${siteUrl}/about` },
};

export default function AboutPage() {
  // Article pages name a Person as author and point here. Publishing the
  // matching Person node makes that claim verifiable rather than dangling.
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR.name,
    jobTitle: AUTHOR.role,
    description: AUTHOR.bio,
    url: `${siteUrl}/about`,
    worksFor: { "@type": "Organization", name: "TopTechs", url: siteUrl },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />
      <p className="chip mb-4">About</p>
      <h1 className="text-3xl sm:text-5xl font-bold">About TopTechs</h1>
      <div className="article-body mt-6">
        <p>
          TopTechs is a technology blog built on a simple idea: tech coverage
          should be <strong>clear, honest and actually useful</strong>. We cover the
          latest gadgets, smartphones, AI tools and consumer technology — and we
          explain them in plain English.
        </p>
        <h2>What we do</h2>
        <ul>
          <li>Review phones, laptops, wearables and smart home devices</li>
          <li>Explain new technology like AI without the buzzwords</li>
          <li>Publish step-by-step guides that solve real problems</li>
          <li>Help you make smarter buying decisions</li>
        </ul>
        <h2>Who writes TopTechs</h2>
        <p>
          <strong>{AUTHOR.name}</strong> — {AUTHOR.role}. {AUTHOR.bio}
        </p>
        <h2>Our editorial approach</h2>
        <p>
          We don&apos;t republish press releases, and we don&apos;t bury answers under
          3,000-word introductions. Every article is written to respect your
          time: what it is, why it matters, and what you should do about it.
        </p>
        <p>
          Prices are checked against live retail listings before publishing and
          re-checked when we update a guide, so the figure you read is the figure
          the shop is charging. Where a product is not sold in India, we say so
          rather than sending you to a store you cannot buy from.
        </p>
        <h2>How we make money</h2>
        <p>
          Some links in our guides are affiliate links: if you buy through them
          we earn a small commission at no extra cost to you. This never changes
          which products we recommend or the order we rank them in. As an Amazon
          Associate we earn from qualifying purchases.
        </p>
        <p>
          Brands can also pay for a sponsored feature, a sponsored article or a
          guest post. These are always labelled, and they never change our
          rankings. Details are on our <a href="/write-for-us">Write for Us page</a>.
        </p>
        <h2>Get in touch</h2>
        <p>
          Questions, corrections or partnership ideas? Reach us anytime at{" "}
          <a href="mailto:spacetoptechs@gmail.com">spacetoptechs@gmail.com</a>{" "}
          or through our contact page.
        </p>
      </div>
    </div>
  );
}
