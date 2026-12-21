export type Faq = { q: string; a: string };

/** Turn admin-form input (array of {q,a}) into a clean JSON string for storage. */
export function serializeFaqs(input: unknown): string {
  if (!Array.isArray(input)) return "[]";
  const clean = input
    .filter((f) => f && typeof f === "object")
    .map((f) => ({
      q: String((f as Record<string, unknown>).q ?? "").trim(),
      a: String((f as Record<string, unknown>).a ?? "").trim(),
    }))
    .filter((f) => f.q && f.a);
  return JSON.stringify(clean);
}

/** Parse a stored FAQ JSON string back into a clean array. */
export function parseFaqs(raw: string | null | undefined): Faq[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((f) => f && typeof f === "object")
      .map((f) => ({
        q: String((f as Record<string, unknown>).q ?? "").trim(),
        a: String((f as Record<string, unknown>).a ?? "").trim(),
      }))
      .filter((f) => f.q && f.a);
  } catch {
    return [];
  }
}
