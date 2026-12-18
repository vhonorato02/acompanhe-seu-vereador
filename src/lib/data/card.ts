import { CARD, OUTCOME } from "@/lib/content/card";
import { TOPICS } from "@/lib/content/topics";
import { enactedBills } from "./analysis";
import { deriveFields } from "./enrichment";
import { isKnownPlace } from "./gazetteer";
import { substituteOf } from "./norms";
import type { CardNote, Dataset, LegislativeRecord } from "./types";

const BILL = /^(Projetos-|Propostas-de-Emenda)/;
const REQUEST = /^(Indicacoes|Requerimentos|Mocoes)/;

function subjectOf(r: LegislativeRecord): string {
  const fields = deriveFields(r);
  const topic = TOPICS.find((t) => t.slug === fields.topics[0])?.name;
  const place = fields.neighborhoods.find(isKnownPlace);
  return [topic, place].filter(Boolean).join(" · ");
}

export function withCards(d: Dataset): Dataset {
  const laws = new Map(enactedBills(d).map(({ bill, law }) => [`${bill.type}:${bill.id}`, law]));
  const note = (r: LegislativeRecord, isNorm: boolean): CardNote => {
    const base = { subject: subjectOf(r) };
    const substitute = substituteOf(r.summary);
    const relation = substitute ? CARD.substitute(substitute.substitute, substitute.bill) : undefined;
    if (isNorm) return { ...base, relation, outcome: OUTCOME.norm };
    const law = laws.get(`${r.type}:${r.id}`);
    if (law) return { ...base, relation, outcome: OUTCOME.law, law: { title: law.title, link: law.link } };
    if (REQUEST.test(r.type) || r.type === "Indicacoes-de-Projetos-de-Lei") return { ...base, relation, outcome: OUTCOME.request };
    return { ...base, relation, outcome: BILL.test(r.type) ? OUTCOME.bill : OUTCOME.other };
  };
  return {
    ...d,
    proposals: d.proposals.map((r) => ({ ...r, card: note(r, false) })),
    measures: d.measures.map((r) => ({ ...r, card: note(r, true) })),
  };
}
