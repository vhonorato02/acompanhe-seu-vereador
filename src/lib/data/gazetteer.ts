import { GAZETTEER } from "@/lib/content/gazetteer";
import { slugify } from "./derive";

const PREFIXES = /^(?:(?:jardim|residencial|parque|loteamento|conjunto-habitacional|condominio-residencial|condominio|vila|bairro|das|dos|de|da|do)-)+/;

const exact = new Set(GAZETTEER.map(slugify));
const cores = new Map<string, number>();
for (const slug of exact) {
  const core = slug.replace(PREFIXES, "");
  cores.set(core, (cores.get(core) ?? 0) + 1);
}

export function isKnownPlace(name: string): boolean {
  const slug = slugify(name).replace(/^distrito-de-/, "");
  if (exact.has(slug)) return true;
  const core = slug.replace(PREFIXES, "");
  return exact.has(core) || cores.get(core) === 1;
}
