import type { Metadata } from "next";
import Link from "next/link";
import FinderQuiz, { type QuizStep, type QuizResult } from "@/components/FinderQuiz";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const TAG = "?tag=toptechs02-21&linkCode=ll2&ref_=as_li_ss_tl";
const BLOB = "/media/products";

export const metadata: Metadata = {
  title: "Laptop Finder — Find Your Laptop in 3 Questions",
  description:
    "Answer three questions about budget, use and portability, and get a laptop recommendation with the current India price.",
  alternates: { canonical: `${siteUrl}/tools/laptop-finder` },
};

const STEPS: QuizStep[] = [
  {
    q: "What's your budget?",
    options: [
      { label: "Up to ₹65,000", tag: "b-low" },
      { label: "₹65,000 – ₹1,50,000", tag: "b-mid" },
      { label: "Above ₹1,50,000", tag: "b-high" },
    ],
  },
  {
    q: "What will you mostly do on it?",
    options: [
      { label: "Study, Office and browsing", tag: "u-study" },
      { label: "Gaming", tag: "u-game" },
      { label: "Coding, design and heavy apps", tag: "u-pro" },
    ],
  },
  {
    q: "How much will you carry it?",
    options: [
      { label: "Every day — keep it light", tag: "p-light" },
      { label: "It mostly stays on my desk", tag: "p-desk" },
    ],
  },
];

const RESULTS: QuizResult[] = [
  {
    tags: ["b-low", "u-study", "p-desk"],
    name: "Acer Aspire 3",
    why: "Ryzen 5, 16GB RAM and a 512GB SSD — the cheapest way to get the specs that stay comfortable for four years of study.",
    price: "~₹60,000",
    url: `https://www.amazon.in/dp/B0DMFBMQMN${TAG}`,
    image: `${BLOB}/sl-acer-aspire3.jpg`,
  },
  {
    tags: ["b-low", "u-study", "p-light"],
    name: "ASUS VivoBook 15",
    why: "Core i5, 16GB and 512GB in a 1.7kg body with 7–9 hours of battery — our overall pick for most Indian students.",
    price: "~₹64,000",
    url: `https://www.amazon.in/dp/B0DTYKLHYC${TAG}`,
    image: `${BLOB}/sl-vivobook15.jpg`,
  },
  {
    tags: ["b-mid", "u-game", "p-desk"],
    name: "ASUS TUF Gaming A16",
    why: "RTX 5050, Ryzen 7 and a 165Hz screen — the best balance of GPU power and price before laptops get silly.",
    price: "~₹1,39,990",
    url: `https://www.amazon.in/dp/B0GVNNKZK2${TAG}`,
    image: `${BLOB}/gl-tuf-a16.jpg`,
  },
  {
    tags: ["b-mid", "u-game", "p-light"],
    name: "ASUS ROG Zephyrus G14",
    why: "Real gaming performance in a 14-inch chassis you can actually carry all day. You pay a premium for the thinness.",
    price: "~₹2,59,990",
    url: `https://www.amazon.in/dp/B09BLBLXJP${TAG}`,
    image: `${BLOB}/gl-zephyrus-g14.jpg`,
  },
  {
    tags: ["b-mid", "u-pro", "p-desk"],
    name: "HP Pavilion (Core Ultra 5)",
    why: "16GB, a 512GB SSD and a 16-inch WUXGA panel — the screen space matters once you are reading code or CAD all day.",
    price: "~₹76,000",
    url: `https://www.amazon.in/dp/B0D268HBQY${TAG}`,
    image: `${BLOB}/sl-hp-pavilion.jpg`,
  },
  {
    tags: ["b-high", "u-pro", "p-light"],
    name: "MacBook Air (M5)",
    why: "Silent, cool, 15+ hours of real battery and it stays fast for years. Check any Windows-only course software first.",
    price: "~₹1,72,490",
    url: `https://www.amazon.in/dp/B0GR1N96QP${TAG}`,
    image: `${BLOB}/sl-macbook-air.jpg`,
  },
  {
    tags: ["b-high", "u-game", "p-desk"],
    name: "Lenovo Legion Pro 7",
    why: "Core Ultra 9 and an RTX 5090. Heavy, loud under load and expensive — but almost nothing portable is faster.",
    price: "~₹4,82,490",
    url: `https://www.amazon.in/dp/B0FDKQLVYK${TAG}`,
    image: `${BLOB}/gl-legion-pro7.jpg`,
  },
];

export default function LaptopFinderPage() {
  const howToLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "TopTechs Laptop Finder",
    applicationCategory: "BrowserApplication",
    operatingSystem: "Any",
    url: `${siteUrl}/tools/laptop-finder`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    description:
      "Answer three questions and get a laptop recommendation with the current India price.",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToLd) }}
      />
      <p className="chip mb-4">Free tool</p>
      <h1 className="text-3xl sm:text-5xl font-bold">Laptop Finder</h1>
      <p className="mt-5 max-w-[54ch] text-[1.05rem] leading-[1.55] text-ink-dim">
        Three questions. One recommendation, with the price the shop is actually
        charging today. No email, no sign-up.
      </p>

      <div className="mt-8">
        <FinderQuiz steps={STEPS} results={RESULTS} />
      </div>

      <p className="mt-8 text-[0.9rem] text-ink-faint">
        Prices checked August 2026 and re-verified when we update a guide. Some
        links are affiliate links — we earn a small commission at no extra cost
        to you, and it never changes what we recommend.
      </p>

      <div className="mt-10 border-t border-line pt-7">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-ink-dim">
          Read the full guides
        </h2>
        <ul className="flex flex-col gap-2 text-[0.98rem]">
          <li>
            <Link href="/laptops/best-laptops-for-students-india-2026" className="text-orange hover:underline">
              Best laptops for students in India →
            </Link>
          </li>
          <li>
            <Link href="/laptops/best-gaming-laptops" className="text-orange hover:underline">
              Best gaming laptops in 2026 →
            </Link>
          </li>
          <li>
            <Link href="/tools" className="text-ink-dim hover:text-orange">
              All free device tests →
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
