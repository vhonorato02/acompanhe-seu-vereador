import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(name) ? [p] : [];
  });
}

describe("tokens de design", () => {
  it("todo var(--token) usado está definido (sobra de sistema visual antigo cai silenciosamente)", () => {
    const sources = files("src").map((p) => readFileSync(p, "utf8"));
    const defined = new Set(sources.flatMap((s) => [...s.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])));

    for (const s of sources) for (const m of s.matchAll(/\["(--[a-z0-9-]+)" as string\]/g)) defined.add(m[1]);
    const used = new Set(sources.flatMap((s) => [...s.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1] ?? "")));
    expect([...used].filter((t) => !defined.has(t)).sort()).toEqual([]);
  });

  it("retratos dos vereadores não aplicam filtro grayscale em CSS", () => {
    const css = files("src").filter((file) => file.endsWith(".css")).map((file) => readFileSync(file, "utf8")).join("\n");
    expect(css).not.toMatch(/grayscale\s*\(/i);
  });
});
