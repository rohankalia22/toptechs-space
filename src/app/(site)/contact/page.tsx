import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the TopTechs team — questions, feedback, corrections and partnerships.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <p className="chip mb-4">Contact</p>
      <h1 className="text-3xl sm:text-5xl font-bold">Contact Us</h1>
      <div className="article-body mt-6">
        <p>
          We read every message. Whether it&apos;s feedback on an article, a
          correction, a product you&apos;d like us to review, or a partnership
          inquiry — get in touch.
        </p>
      </div>

      <div className="card mt-8 p-8">
        <h2 className="text-xl font-bold">Email us</h2>
        <p className="mt-2 text-ink-dim">
          The fastest way to reach the TopTechs team:
        </p>
        <a href="mailto:spacetoptechs@gmail.com" className="btn-primary mt-5">
          spacetoptechs@gmail.com
        </a>
        <p className="mt-5 text-sm text-ink-dim">
          We typically respond within 1–2 business days.
        </p>
      </div>
    </div>
  );
}
