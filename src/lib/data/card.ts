import { CARD, OUTCOME } from "@/lib/content/card";
import { TOPICS } from "@/lib/content/topics";
import { enactedBills } from "./analysis";
import { deriveFields } from "./enrichment";
import { isKnownPlace } from "./gazetteer";
import { natureOf } from "./nature";
import { substituteOf } from "./norms";
import type { CardNote, Dataset, LegislativeRecord } from "./types";

const BILL = /^(Projetos-|Propostas-de-Emenda)/;

function subjectOf(r: LegislativeRecord): string {
  const fields = deriveFields(r);
  const topic = TOPICS.find((t) => t.slug === fields.topics[0])?.name;
  const place = fields.neighborhoods.find(isKnownPlace);
  return [topic, place].filter(Boolean).join(" · ");
}

export function outcomeOf(r: LegislativeRecord): string {
  if (r.type === "Indicacoes-de-Projetos-de-Lei") return OUTCOME.suggestion;
  if (r.type.startsWith("Emenda-Impositiva")) return OUTCOME.budgetAmendment;
  if (r.type === "Emendas") return OUTCOME.amendment;
  const { group } = deriveFields(r);
  if (group === "homenagens") return OUTCOME.honour;
  if (group === "pedidos") return OUTCOME.request;
  return BILL.test(r.type) ? OUTCOME.bill : OUTCOME.other;
}

export function withCards(d: Dataset): Dataset {
  const laws = new Map(enactedBills(d).map(({ bill, law }) => [`${bill.type}:${bill.id}`, law]));
  const note = (r: LegislativeRecord, isNorm: boolean): CardNote => {
    const base = { subject: isNorm ? natureOf(r.summary) : subjectOf(r), collectedAt: d.run.collectedAt };
    const substitute = substituteOf(r.summary);
    const relation = substitute ? CARD.substitute(substitute.substitute, substitute.bill) : undefined;
    if (isNorm) return { ...base, relation, outcome: OUTCOME.norm };
    const law = laws.get(`${r.type}:${r.id}`);
    if (law) return { ...base, relation, outcome: OUTCOME.law, law: { title: law.title, link: law.link } };
    return { ...base, relation, outcome: outcomeOf(r) };
  };
  return {
    ...d,
    proposals: d.proposals.map((r) => ({ ...r, card: note(r, false) })),
    measures: d.measures.map((r) => ({ ...r, card: note(r, true) })),
  };
}
