/**
 * Single source of truth for the site byline. Used by the author box and by
 * the Person node in Article schema, so the visible credit and the structured
 * data can never drift apart.
 *
 * `image` is intentionally empty until a real headshot is supplied — the
 * author box falls back to initials at identical dimensions.
 */
export const AUTHOR = {
  name: "Rohan Kalia",
  role: "Senior AI SEO Specialist",
  initials: "RK",
  image: "",
  bio: "Rohan tests and writes about consumer tech for Indian buyers — laptops, phones, audio and home gadgets. Every recommendation is checked against live retail listings, and prices are re-verified before publishing.",
} as const;
