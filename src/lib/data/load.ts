import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { withCards } from "./card";
import { uniqueMeasures } from "./norms";
import type { Dataset } from "./types";

let cache: Dataset | null = null;

export function dataset(): Dataset {
  if (cache) return cache;
  const file = process.env.PORTAL_DATA_FILE === "/tmp/portal-dataset.json" ? "/tmp/portal-dataset.json" : path.join(process.cwd(), "data/generated/dataset.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as Dataset;
  cache = withCards({ ...stored, measures: uniqueMeasures(stored.measures) });
  return cache;
}

export function typeTitle(d: Dataset, contract: string): string {
  return d.types.find((t) => t.contract === contract)?.title ?? contract;
}
