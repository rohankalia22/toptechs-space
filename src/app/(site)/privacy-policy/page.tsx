import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How TopTechs collects, uses and protects your information, including cookies and advertising.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="chip mb-4">Legal</p>
      <h1 className="text-3xl sm:text-5xl font-bold">Privacy Policy</h1>
      <div className="article-body mt-6">
        <p>
          <em>Last updated: July 16, 2026</em>
        </p>
        <p>
          This Privacy Policy describes how TopTechs (&quot;we&quot;, &quot;us&quot;,
          accessible at toptechs.space) collects, uses and protects information
          when you visit our website.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Usage data:</strong> pages visited, time on site, browser
            type and approximate location, collected through standard analytics
            tools.
          </li>
          <li>
            <strong>Contact information:</strong> if you email us, we receive
            your email address and the contents of your message.
          </li>
        </ul>

        <h2>Cookies</h2>
        <p>
          We use cookies to operate the site and understand how visitors use
          it. Third-party vendors, including Google, use cookies to serve ads
          based on your prior visits to this and other websites. You can opt
          out of personalized advertising by visiting{" "}
          <a href="https://www.google.com/settings/ads" rel="nofollow">
            Google Ads Settings
          </a>
          .
        </p>

        <h2>Advertising</h2>
        <p>
          We display advertisements served by Google AdSense. Google&apos;s use
          of advertising cookies enables it and its partners to serve ads
          based on your visits to this site and/or other sites on the
          Internet. For more information, see{" "}
          <a href="https://policies.google.com/technologies/ads" rel="nofollow">
            How Google uses information from sites that use its services
          </a>
          .
        </p>
        <p>
          We also publish paid content for brands: sponsored product features,
          sponsored articles and guest posts. Each one is labelled Sponsored or
          Guest post where you can see it, and paid links carry
          rel=&quot;sponsored&quot;. Our ranked picks are never for sale. See{" "}
          <a href="/write-for-us">Write for Us</a> for how this works.
        </p>

        <h2>How we use information</h2>
        <ul>
          <li>To operate, maintain and improve the website</li>
          <li>To respond to your messages and inquiries</li>
          <li>To measure content performance and readership</li>
        </ul>

        <h2>Data sharing</h2>
        <p>
          We do not sell your personal information. We share data only with
          service providers necessary to run this website (such as hosting and
          analytics providers) and as required by law.
        </p>

        <h2>Your rights</h2>
        <p>
          Depending on your location, you may have rights to access, correct or
          delete personal data we hold about you. To exercise these rights,
          contact us at{" "}
          <a href="mailto:spacetoptechs@gmail.com">spacetoptechs@gmail.com</a>.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Changes will be
          posted on this page with an updated revision date.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Email{" "}
          <a href="mailto:spacetoptechs@gmail.com">spacetoptechs@gmail.com</a>.
        </p>
      </div>
    </div>
  );
}
