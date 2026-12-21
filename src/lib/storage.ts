// Stores image bytes and returns a public URL.
//
// Mirrors the logic in the upload route: Vercel Blob in production (when
// BLOB_READ_WRITE_TOKEN is set), otherwise on disk under /public/uploads for
// local development.

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function storeImage(
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const ext = EXT_BY_TYPE[contentType] ?? ".png";
  const name = `${crypto.randomUUID()}${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, buffer, {
      access: "public",
      contentType,
    });
    return blob.url;
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);
  return `/uploads/${name}`;
}
