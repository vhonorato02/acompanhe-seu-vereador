import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("service worker: precache só com arquivos que existem", () => {
  const sw = readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
  const list = /const PRECACHE = \[([^\]]*)\]/.exec(sw)?.[1] ?? "";
  const paths = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "");
  if (/\bOFFLINE\b/.test(list)) paths.push(/const OFFLINE = "([^"]+)"/.exec(sw)?.[1] ?? "");

  it("encontra a lista", () => {
    expect(paths.length).toBeGreaterThan(1);
  });

  it.each(paths)("%s existe em public/ ou como rota do app", (c) => {
    const name = c.replace(/^\//, "");
    const candidates = [
      path.join("public", name),
      path.join("src/app", name),
      path.join("src/app", name, "page.tsx"),
    ];
    expect(candidates.some((x) => existsSync(path.join(process.cwd(), x))), c).toBe(true);
  });
});

describe("ícones e ativos da marca em PNG", () => {
  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const active: ReadonlyArray<[string, number, number]> = [
    ["public/icones/icone-192.png", 192, 192],
    ["public/icones/icone-512.png", 512, 512],
    ["public/icones/icone-maskable-512.png", 512, 512],
    ["src/app/icon.png", 64, 64],
    ["src/app/apple-icon.png", 180, 180],
    ["public/marca/emblema.png", 98, 96],
    ["public/marca/logo-osb.png", 672, 246],
  ];

  it.each(active)("%s existe, tem assinatura PNG e dimensões %ix%i", (file, width, alt) => {
    const bytes = readFileSync(path.join(process.cwd(), file));
    expect(bytes.subarray(0, 8)).toEqual(PNG_SIG);
    expect(bytes.toString("ascii", 12, 16)).toBe("IHDR");
    expect(bytes.readUInt32BE(16)).toBe(width);
    expect(bytes.readUInt32BE(20)).toBe(alt);
  });
});
