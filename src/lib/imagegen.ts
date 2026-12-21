// AI image generation — three free providers behind one interface.
//
// Each generator returns raw image bytes plus a content type. The caller
// (API route or CLI script) decides where to store them.
//
//   • gemini       — Google Gemini Flash Image ("Nano Banana"). Best quality,
//                    but PAID ONLY: as of 2026-08 every Gemini image model
//                    reports free-tier limit 0, so the project needs billing
//                    enabled. Needs GEMINI_API_KEY.
//   • cloudflare   — Cloudflare Workers AI, FLUX.1 [schnell]. ~10k neurons/day
//                    free. Needs CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN.
//   • pollinations — Pollinations.ai (FLUX). No key at all, but rate-limited
//                    (~1 request / 15s) and no uptime guarantee. Zero setup.

export type Provider = "gemini" | "cloudflare" | "pollinations";

export type GenerateOptions = {
  prompt: string;
  width?: number;
  height?: number;
};

export type GeneratedImage = {
  buffer: Buffer;
  contentType: string;
};

export const PROVIDERS: { id: Provider; label: string; note: string }[] = [
  { id: "gemini", label: "Google Gemini (best quality)", note: "~500/day" },
  { id: "cloudflare", label: "Cloudflare Flux", note: "~2000/day" },
  { id: "pollinations", label: "Pollinations (no key)", note: "instant" },
];

/** Human-readable reason a provider can't run, or null if it's ready. */
export function providerUnavailable(provider: Provider): string | null {
  if (provider === "gemini" && !process.env.GEMINI_API_KEY) {
    return "GEMINI_API_KEY is not set.";
  }
  if (
    provider === "cloudflare" &&
    (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN)
  ) {
    return "CLOUDFLARE_ACCOUNT_ID and/or CLOUDFLARE_API_TOKEN are not set.";
  }
  return null; // pollinations needs nothing
}

export async function generateImage(
  provider: Provider,
  opts: GenerateOptions
): Promise<GeneratedImage> {
  const prompt = opts.prompt.trim();
  if (!prompt) throw new Error("Prompt is empty.");

  switch (provider) {
    case "gemini":
      return generateWithGemini(prompt);
    case "cloudflare":
      return generateWithCloudflare(prompt);
    case "pollinations":
      return generateWithPollinations(prompt, opts.width, opts.height);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

// ---------------------------------------------------------------------------

async function generateWithGemini(prompt: string): Promise<GeneratedImage> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");

  const model = "gemini-2.5-flash-image";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const parts: { inlineData?: { data: string; mimeType: string } }[] =
    data?.candidates?.[0]?.content?.parts ?? [];
  const image = parts.find((p) => p.inlineData)?.inlineData;
  if (!image) {
    throw new Error("Gemini returned no image (it may have refused the prompt).");
  }

  return {
    buffer: Buffer.from(image.data, "base64"),
    contentType: image.mimeType || "image/png",
  };
}

async function generateWithCloudflare(prompt: string): Promise<GeneratedImage> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) {
    throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be set.");
  }

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, steps: 8 }),
    }
  );

  if (!res.ok) {
    throw new Error(`Cloudflare error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const b64: string | undefined = data?.result?.image;
  if (!b64) throw new Error("Cloudflare returned no image.");

  return { buffer: Buffer.from(b64, "base64"), contentType: "image/jpeg" };
}

async function generateWithPollinations(
  prompt: string,
  width = 1200,
  height = 630
): Promise<GeneratedImage> {
  const url =
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
    `?width=${width}&height=${height}&nologo=true&model=flux`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Pollinations error ${res.status}: ${await res.text()}`);
  }

  const contentType = res.headers.get("content-type") || "image/jpeg";
  if (!contentType.startsWith("image/")) {
    throw new Error("Pollinations did not return an image (likely rate-limited).");
  }

  return {
    buffer: Buffer.from(await res.arrayBuffer()),
    contentType,
  };
}
