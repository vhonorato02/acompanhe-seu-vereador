import { describe, expect, it, vi } from "vitest";
import { MAX_PHOTO_BYTES, fetchOfficialPhoto, validatePhotoUrl } from "@/lib/council/photos";

const OFFICIAL_URL = "https://www.pindamonhangaba.sp.leg.br/news/2026/11/retrato.jpeg";

describe("council member photos", () => {
  it("accepts images from the Câmara", () => {
    expect(validatePhotoUrl(OFFICIAL_URL).hostname).toBe("www.pindamonhangaba.sp.leg.br");
  });

  it.each([
    "http://www.pindamonhangaba.sp.leg.br/news/x.jpg",
    "https://www.pindamonhangaba.sp.leg.br.evil.example/x.jpg",
    "https://127.0.0.1/x.jpg",
    "https://www.pindamonhangaba.sp.leg.br:8443/x.jpg",
    "https://user@www.pindamonhangaba.sp.leg.br/x.jpg",
    "file:///etc/passwd",
    "https://www.pindamonhangaba.sp.leg.br/x.svg",
  ])("bloqueia origem suspeita: %s", (url) => {
    expect(() => validatePhotoUrl(url)).toThrow();
  });

  it("does not hit the network when the origin is invalid", async () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    await expect(fetchOfficialPhoto("https://localhost/foto.jpg", fetchImpl)).rejects.toThrow();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("disables redirects and validates the received JPEG image", async () => {
    const fetchImpl: typeof fetch = async (_url, options) => {
      expect(options?.redirect).toBe("error");
      return new Response(new Uint8Array([255, 216, 255, 0, 1]), { headers: { "content-type": "image/jpeg" } });
    };
    await expect(fetchOfficialPhoto(OFFICIAL_URL, fetchImpl)).resolves.toEqual(Buffer.from([255, 216, 255, 0, 1]));
  });

  it("rejects an excessive declared size and content disguised as a photo", async () => {
    const large: typeof fetch = async () => new Response("x", {
      headers: { "content-type": "image/jpeg", "content-length": String(MAX_PHOTO_BYTES + 1) },
    });
    const fake: typeof fetch = async () => new Response("<html>captcha</html>", {
      headers: { "content-type": "image/jpeg" },
    });
    await expect(fetchOfficialPhoto(OFFICIAL_URL, large)).rejects.toThrow("5 MiB");
    await expect(fetchOfficialPhoto(OFFICIAL_URL, fake)).rejects.toThrow("Image signature");
  });
});
