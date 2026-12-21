import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { storeImage } from "@/lib/storage";
import {
  generateImage,
  providerUnavailable,
  type Provider,
} from "@/lib/imagegen";

const VALID: Provider[] = ["gemini", "cloudflare", "pollinations"];

// Image generation can take a while (Gemini especially). Give it room.
export const maxDuration = 60;

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const prompt = String(body.prompt ?? "").trim();
    const provider = String(body.provider ?? "") as Provider;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }
    if (!VALID.includes(provider)) {
      return NextResponse.json({ error: "Unknown provider." }, { status: 400 });
    }

    const unavailable = providerUnavailable(provider);
    if (unavailable) {
      return NextResponse.json({ error: unavailable }, { status: 400 });
    }

    const image = await generateImage(provider, {
      prompt,
      width: Number(body.width) || 1200,
      height: Number(body.height) || 630,
    });

    const url = await storeImage(image.buffer, image.contentType);
    return NextResponse.json({ url });
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Image generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
