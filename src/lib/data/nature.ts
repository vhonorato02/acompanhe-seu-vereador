import { NATURE, NATURES } from "@/lib/content/nature";
import { normalizeText } from "./derive";

export function natureOf(summary: string): string {
  const text = normalizeText(summary);
  return NATURES.find((n) => n.re.test(text))?.name ?? NATURE.other;
}

export function byNature(laws: ReadonlyArray<{ summary: string }>): Array<{ name: string; n: number }> {
  const counter = new Map<string, number>();
  for (const law of laws) {
    const name = natureOf(law.summary);
    counter.set(name, (counter.get(name) ?? 0) + 1);
  }
  return [...counter].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "pt-BR"));
}
