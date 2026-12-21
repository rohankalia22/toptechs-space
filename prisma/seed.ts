import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@toptechs.space";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set in .env");

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, name: "Admin" },
  });
  console.log(`Admin user ready: ${email}`);

  const categories = [
    { name: "Smartphones", slug: "smartphones", description: "Latest smartphone launches, reviews and comparisons." },
    { name: "Laptops & PCs", slug: "laptops-pcs", description: "Laptops, desktops and PC hardware news and reviews." },
    { name: "Artificial Intelligence", slug: "artificial-intelligence", description: "AI tools, models and how they change everyday tech." },
    { name: "Gadgets", slug: "gadgets", description: "Wearables, smart home devices and cool new gadgets." },
    { name: "How-To Guides", slug: "how-to-guides", description: "Step-by-step guides to get more out of your tech." },
  ];

  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  console.log(`Seeded ${categories.length} categories`);

  const smartphones = await prisma.category.findUnique({ where: { slug: "smartphones" } });
  const ai = await prisma.category.findUnique({ where: { slug: "artificial-intelligence" } });
  const gadgets = await prisma.category.findUnique({ where: { slug: "gadgets" } });

  const posts = [
    {
      title: "Welcome to TopTechs — Your New Home for Tech News",
      slug: "welcome-to-toptechs",
      excerpt:
        "TopTechs covers the latest gadgets, smartphones, AI breakthroughs and practical guides — written for real people, not spec sheets.",
      content: `<h2>What is TopTechs?</h2><p>TopTechs is a technology blog dedicated to helping you keep up with the fast-moving world of consumer tech. From flagship smartphone launches to the AI tools quietly changing how we work, we break down what actually matters — and skip the jargon.</p><h2>What you'll find here</h2><ul><li><strong>Honest reviews</strong> of phones, laptops and gadgets</li><li><strong>Plain-English explainers</strong> on new technology like AI and smart home standards</li><li><strong>How-to guides</strong> that solve real problems</li><li><strong>Buying advice</strong> so you spend your money wisely</li></ul><h2>Our promise</h2><p>No recycled press releases. No 3,000-word intros before the answer. Just clear, useful tech coverage you can act on.</p><p>Bookmark us, and welcome aboard.</p>`,
      published: true,
      featured: true,
      categoryId: gadgets?.id,
      tags: "toptechs,announcement",
      publishedAt: new Date("2026-07-14T10:00:00Z"),
    },
    {
      title: "5 AI Tools That Actually Save You Time in 2026",
      slug: "5-ai-tools-that-save-you-time-2026",
      excerpt:
        "Forget the hype — these five AI tools genuinely earn their place in your daily workflow, from writing to scheduling to research.",
      content: `<h2>AI is everywhere — but what's actually useful?</h2><p>Every app now claims to be "AI-powered". Most of it is noise. After testing dozens of tools, these five consistently saved us real time every week.</p><h2>1. AI assistants for deep work</h2><p>Modern AI assistants can draft documents, summarize long reports and answer research questions with sources. The trick is treating them as a fast first draft, not a final answer.</p><h2>2. Meeting note-takers</h2><p>Automatic transcription and summary tools mean you never scramble to remember action items again. Most integrate directly with your calendar.</p><h2>3. Email triage</h2><p>AI email clients now sort, summarize and even draft replies for routine messages, cutting inbox time dramatically.</p><h2>4. Image cleanup tools</h2><p>One-click background removal and object erasing that used to require Photoshop skills is now instant and mostly free.</p><h2>5. Code and spreadsheet helpers</h2><p>Even non-programmers can automate repetitive spreadsheet work by describing what they want in plain English.</p><h2>The bottom line</h2><p>Pick one tool, use it for two weeks, and measure the time saved before adding another. Tools should reduce your workload — not become another thing to manage.</p>`,
      published: true,
      featured: false,
      categoryId: ai?.id,
      tags: "ai,productivity,tools",
      publishedAt: new Date("2026-07-15T09:00:00Z"),
    },
    {
      title: "How to Choose a Smartphone in 2026: The Only Guide You Need",
      slug: "how-to-choose-a-smartphone-2026",
      excerpt:
        "Flagship, mid-range or budget? Here's a practical framework for picking your next phone without overpaying for specs you'll never use.",
      content: `<h2>Start with your budget, not the brand</h2><p>The best phone is the one that fits how you actually use it. Before comparing camera samples, decide your ceiling: budget (under $250), mid-range ($250–600), or flagship ($600+).</p><h2>The specs that matter in 2026</h2><ul><li><strong>Battery:</strong> 5,000mAh+ with fast charging is the new normal — don't settle for less.</li><li><strong>Software updates:</strong> Look for at least 4–5 years of promised security updates.</li><li><strong>Display:</strong> 120Hz is standard even in mid-range now.</li><li><strong>Storage:</strong> 256GB is the sweet spot; cloud storage subscriptions add up.</li></ul><h2>The specs that don't matter (much)</h2><p>Megapixel counts, benchmark scores and 8K video are marketing numbers. A well-tuned 50MP camera beats a poorly-tuned 200MP one every time.</p><h2>Our recommendation framework</h2><p>Write down the three things you do most on your phone. Photos? Gaming? Battery-heavy travel days? Buy the phone that's best at <em>your</em> top three — and ignore the rest of the spec sheet.</p>`,
      published: true,
      featured: false,
      categoryId: smartphones?.id,
      tags: "smartphones,buying-guide",
      publishedAt: new Date("2026-07-16T08:00:00Z"),
    },
  ];

  for (const p of posts) {
    await prisma.post.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }
  console.log(`Seeded ${posts.length} sample posts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
