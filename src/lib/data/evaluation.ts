import { TOPICS, topicsOf } from "@/lib/content/topics";
import { neighborhoodsOf } from "./extraction";

export interface GoldenItem {
  key: string;
  split: string;
  stratum: string;
  type: string;
  period: string;
  member: string;
  labels: string[];
  previous: string[];
  text: string;
}

export interface Ratio {
  hits: number;
  total: number;
  value: number | null;
  low: number | null;
  high: number | null;
}

export const predict = (text: string) => topicsOf(text, neighborhoodsOf(text)).filter((t) => t !== "homenagens");

export function ratio(hits: number, total: number): Ratio {
  if (total === 0) return { hits, total, value: null, low: null, high: null };
  const z = 1.96;
  const p = hits / total;
  const d = 1 + (z * z) / total;
  const centre = (p + (z * z) / (2 * total)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / d;
  const round = (v: number) => Math.round(v * 1000) / 1000;
  return { hits, total, value: round(p), low: round(Math.max(0, centre - half)), high: round(Math.min(1, centre + half)) };
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

function exactBy(items: GoldenItem[], field: "type" | "period" | "member", predictions: Map<string, string[]>) {
  return [...new Set(items.map((i) => i[field]))].sort().map((name) => {
    const group = items.filter((i) => i[field] === name);
    return { name, ...ratio(group.filter((i) => same(i.labels, predictions.get(i.key)!)).length, group.length) };
  });
}

export function evaluate(items: GoldenItem[]) {
  const current = new Map(items.map((i) => [i.key, predict(i.text)]));
  const previous = new Map(items.map((i) => [i.key, i.previous]));
  const random = items.filter((i) => i.stratum === "aleatoria");
  const categories = TOPICS.filter((t) => t.slug !== "homenagens").map(({ slug, name }) => {
    const measure = (predictions: Map<string, string[]>, pool: GoldenItem[]) => {
      const predicted = pool.filter((i) => predictions.get(i.key)!.includes(slug));
      const relevant = random.filter((i) => i.labels.includes(slug));
      return {
        precision: ratio(predicted.filter((i) => i.labels.includes(slug)).length, predicted.length),
        recall: ratio(relevant.filter((i) => predictions.get(i.key)!.includes(slug)).length, relevant.length),
      };
    };
    const own = items.filter((i) => i.stratum === "aleatoria" || i.stratum === slug);
    const after = measure(current, own);
    const falsePositive = own.find((i) => current.get(i.key)!.includes(slug) && !i.labels.includes(slug));
    const falseNegative = random.find((i) => i.labels.includes(slug) && !current.get(i.key)!.includes(slug));
    return {
      slug,
      name,
      precision: after.precision,
      recall: after.recall,
      randomPrecision: measure(current, random).precision,
      previousPrecision: measure(previous, random).precision,
      previousRecall: measure(previous, random).recall,
      falsePositive: falsePositive ? { key: falsePositive.key, text: falsePositive.text } : null,
      falseNegative: falseNegative ? { key: falseNegative.key, text: falseNegative.text } : null,
    };
  });
  const exact = (predictions: Map<string, string[]>) => ratio(random.filter((i) => same(i.labels, predictions.get(i.key)!)).length, random.length);
  return {
    sample: items.length,
    random: random.length,
    exact: exact(current),
    previousExact: exact(previous),
    byType: exactBy(random, "type", current),
    byPeriod: exactBy(random, "period", current),
    byMember: exactBy(random, "member", current),
    categories,
  };
}
