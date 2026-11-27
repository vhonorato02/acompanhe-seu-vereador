import { USER_AGENT } from "./client";
import { councilOrigin } from "./origin";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export function validatePhotoUrl(url: string): URL {
  const origin = councilOrigin(url);
  if (!origin || !/\.(?:jpe?g|png|webp)$/i.test(origin.pathname)) {
    throw new Error("Photo is outside the allowed official origin");
  }
  return origin;
}

function validImage(type: string, bytes: Buffer): boolean {
  if (type === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  return false;
}

export async function fetchOfficialPhoto(url: string, fetchImpl: typeof fetch = fetch): Promise<Buffer> {
  const origin = validatePhotoUrl(url);
  const response = await fetchImpl(origin, {
    headers: { "User-Agent": USER_AGENT, Accept: "image/jpeg,image/png,image/webp" },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status !== 200) throw new Error(`Photo request returned HTTP ${response.status}`);
  const type = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(type)) {
    throw new Error("Unexpected image content type");
  }
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_PHOTO_BYTES) throw new Error("Photo exceeds 5 MiB");
  if (!response.body) throw new Error("Photo response has no body");
  const reader = response.body.getReader();
  const parts: Buffer[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_PHOTO_BYTES) throw new Error("Photo exceeds 5 MiB");
      parts.push(Buffer.from(value));
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  if (size === 0) throw new Error("Photo is empty");
  const bytes = Buffer.concat(parts, size);
  if (!validImage(type, bytes)) throw new Error("Image signature does not match the content type");
  return bytes;
}
