// Hero-image prompt templates for post covers.
//
// Adapted from the "Awesome Nano Banana Pro Prompts" collection
// (https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts,
// © YouMind OpenLab, CC BY 4.0). The source prompts are community-collected;
// these are rewritten for TopTechs and our 1200×630 cover size.
//
// Why templates at all: the generators are only as good as the prompt they get.
// A bare post title produces generic stock-looking art, so each template supplies
// the scene, the light and the camera, leaving only the subject to vary.

/** Cover images are 1200×630, so every template renders 16:9 landscape. */
export const COVER_WIDTH = 1200;
export const COVER_HEIGHT = 630;

// ---------------------------------------------------------------------------
// Two briefs, because covers do two different jobs.
//
// REAL is for covers that should read as a photograph somebody took. What makes
// generated images look generated is not resolution — it is the absence of
// accident. Studio vocabulary ("editorial", "cinematic", "premium", "ultra
// detailed", "tack sharp", "softbox", "gel") steers these models straight into a
// CGI product ad: seamless backdrop, one keyed light, spotless surfaces,
// dead-centre symmetry. That vocabulary is deliberately absent here, replaced by
// the things a real camera cannot avoid — two mismatched light sources, dust,
// a room behind the subject, sensor noise, slightly wrong framing.
//
// Trade-off worth knowing: real light is not monochrome. These covers keep a warm
// lamp as the accent tying back to #ff6a3c, but they also carry neutral greys and
// cool daylight. That mixture is precisely why they read as shot, not rendered.
// A cover that is perfectly on-palette will always look like a render.
const REAL = `
Light: overcast daylight through a window just out of frame to the left, and a
warm tungsten desk lamp spilling in from the right — two colour temperatures
meeting, neither corrected.
Surfaces: real wear. Fine dust, a few fingerprint smudges, faint scuffs. Nothing
polished, nothing spotless.
Frame: handheld and slightly off-centre, arranged the way someone actually put it
down rather than styled. Quieter space toward the left so a headline can sit over
it.
Capture: 35mm at f/2 on a mirrorless camera, ISO 1600, fine sensor noise in the
shadows, shallow focus with the room falling away behind, unretouched, natural
colour, 16:9.`.trim();

// GRAPHIC is for covers that are openly designed — an infographic or a diagram
// has no reason to pretend it was photographed, and asking for both at once
// produces the worst of each. Here the site palette can be stated directly.
const GRAPHIC = `
Flat designed graphic, not a photograph. Near-black charcoal ground (#100f0d),
warm cream linework (#f5f2ea), one vivid orange accent (#ff6a3c) used sparingly.
Generous empty space toward the left for a headline. Crisp edges, even lighting,
no texture, no photographic grain. 16:9.`.trim();

export type HeroTemplate = {
  id: string;
  label: string;
  /** Shown under the picker so the editor knows when to reach for it. */
  hint: string;
  /** Long, structured prompt — for models that read the whole thing (lucid, Gemini). */
  build: (subject: string) => string;
  /**
   * Short prompt for FLUX.1 schnell, whose text encoder reads only ~256 tokens.
   * Feeding it `build()` overflows the window and it starts inventing garbled
   * signage instead of the subject, so these stay terse. schnell also takes no
   * negative_prompt, so every phrase here must be stated positively — a "no red"
   * would be fed in as a positive token and make the image redder.
   */
  buildShort: (subject: string) => string;
};

/** Colour words schnell responds to, steering off its red-and-ROG default. */
const FLUX_COLOR =
  "warm amber and tangerine light, soft peach highlights, " +
  "deep charcoal and near-black surroundings";
/** Positive phrasing for "keep trademarks and garbled signage out of frame". */
const FLUX_CLEAN =
  "plain unmarked casings, smooth blank surfaces, clean unbranded industrial design";
/** Positive phrasing for "look photographed, not rendered". */
const FLUX_REAL =
  "candid handheld photo, available window light, visible dust and smudges, " +
  "slight sensor noise, unretouched snapshot";

export const HERO_TEMPLATES: HeroTemplate[] = [
  {
    id: "none",
    label: "No template — use my prompt as-is",
    hint: "Sends exactly what you type.",
    build: (subject) => subject,
    buildShort: (subject) => subject,
  },
  {
    id: "product-cluster",
    label: "Product cluster",
    hint: 'Roundups — "best laptops under ₹60,000". Several products together.',
    build: (subject) => `
A photograph of three ${subject} on a used wooden desk in a home office, set
down casually at different angles rather than lined up, one slightly overlapping
another. Screens are on but dim, showing an ordinary desktop.
Around them, the everyday clutter of a desk actually being worked at: a coiled
braided cable, a ceramic mug near the edge of frame, a spiral notebook with a pen
across it, all a little out of focus.
Behind, a lived-in room falls away into soft blur — the corner of a bookshelf, a
wall socket, a radiator.
${REAL}`.trim(),
    buildShort: (subject) =>
      `three ${subject} set down at angles on a used wooden desk, screens dimly ` +
      `on, coiled cable and a ceramic mug nearby, lived-in room blurred behind, ` +
      `${FLUX_COLOR}, ${FLUX_REAL}, ${FLUX_CLEAN}`,
  },
  {
    id: "editorial-hero",
    label: "Single product on a desk",
    hint: "One-product review where the device is the whole story.",
    build: (subject) => `
A photograph of a single ${subject} on a used wooden desk, pushed slightly off
centre, seen from a low three-quarter angle at about eye level with the desk.
The surface shows real use: dust caught in the raking light, a faint ring from a
mug, a stray cable running out of frame.
Behind it a lived-in room falls out of focus — a window frame, the edge of a
curtain, a shelf.
${REAL}`.trim(),
    buildShort: (subject) =>
      `a single ${subject} on a used wooden desk, low three-quarter angle, dust ` +
      `in the raking light, stray cable, lived-in room blurred behind, ` +
      `${FLUX_COLOR}, ${FLUX_REAL}, ${FLUX_CLEAN}`,
  },
  {
    id: "in-hand",
    label: "Held in hand",
    hint: "Phones, wearables, anything small. Reads as genuinely hands-on.",
    build: (subject) => `
A photograph of a ${subject} held in one hand, shot over the holder's shoulder so
the hand and forearm are in frame and the device fills the lower right. Screen on
but dim. A thumb rests naturally against the edge; skin texture and a fingernail
are visible.
Beyond the hand, an ordinary room recedes out of focus — a doorway, a chair, a
window blown out white.
${REAL}`.trim(),
    buildShort: (subject) =>
      `a ${subject} held in one hand, thumb against the edge, shot over the ` +
      `shoulder, ordinary room out of focus behind, screen dimly on, ` +
      `${FLUX_COLOR}, ${FLUX_REAL}, ${FLUX_CLEAN}`,
  },
  {
    id: "spec-bento",
    label: "Spec panel (designed, not photo)",
    hint: "Explainers. Openly a graphic — specs as labelled panels.",
    build: (subject) => `
A designed spec panel about ${subject}. An asymmetric grid: one large panel
holding a clean line illustration of the device, and four to six smaller panels
around it. Each small panel carries one short label and one bold value, drawn
from chip, battery life, weight, display and connectivity. Large legible type
only, no paragraphs.
${GRAPHIC}`.trim(),
    buildShort: (subject) =>
      `designed spec panel grid about a ${subject}, line illustration in the ` +
      `large panel, short bold labels in the small ones, charcoal ground, ` +
      `cream linework, one orange accent, flat graphic, crisp edges`,
  },
  {
    id: "cutaway",
    label: "Technical cutaway (designed, not photo)",
    hint: "How-to posts. A labelled diagram of what is inside something.",
    build: (subject) => `
A technical cutaway diagram of ${subject}, sliced open to show the interior
components laid out clearly, with a few large callout labels pointing at the main
parts — short words only, no paragraphs.
${GRAPHIC}`.trim(),
    buildShort: (subject) =>
      `technical cutaway diagram of a ${subject} sliced open, interior parts ` +
      `labelled with a few short callouts, charcoal ground, cream linework, ` +
      `one orange accent, flat graphic, crisp edges`,
  },
];

/**
 * Reduce a post title to the bare product noun the image should show.
 *
 * Titles carry SEO furniture ("Best … in 2026: Top 5 Picks Under ₹15,000") that
 * an image model will try to render as literal signage. Feeding it "gaming
 * laptops" instead of the full headline is the difference between a product shot
 * and a wall of garbled text.
 */
export function subjectFromTitle(title: string): string {
  return (
    title
      // Drop everything from the first colon or em dash — that's the subtitle.
      .split(/[:—]/)[0]
      .replace(/\b(the\s+)?best\b/gi, "")
      .replace(/\bhow to\b/gi, "")
      .replace(/\btop\s+\d+\b/gi, "")
      .replace(/\bin\s+(19|20)\d{2}\b/gi, "")
      .replace(/\(?(19|20)\d{2}\)?/g, "")
      .replace(/\bunder\s+[₹$€£]?[\d,]+k?\b/gi, "")
      .replace(/\bfor\s+(every\s+)?(budget|room|beginners?)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase() || title.trim()
  );
}

/**
 * `variant: "short"` targets FLUX.1 schnell; "long" targets models that read the
 * whole prompt (lucid-origin, Gemini). Passing a long prompt to schnell makes it
 * hallucinate garbled signage, so the caller must match the form to its provider.
 */
export function buildHeroPrompt(
  templateId: string,
  subject: string,
  variant: "long" | "short" = "long"
): string {
  const template = HERO_TEMPLATES.find((t) => t.id === templateId);
  const trimmed = subject.trim();
  if (!template || template.id === "none") return trimmed;
  return variant === "short" ? template.buildShort(trimmed) : template.build(trimmed);
}
