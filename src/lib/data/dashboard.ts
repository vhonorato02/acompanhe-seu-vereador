import "server-only";
import { context, legislativeFunnel, months, memberPairs, byNeighborhood, byRecipient, byGroup, byMonth, byTopic, enactedBills } from "./analysis";
import { dataset } from "./load";
import { countBy, filterRecords, type Filters } from "./query";
import type { Dataset } from "./types";

function compute(d: Dataset) {
  const monthList = months(d.scope.start, d.run.collectedAt);
  const requests = filterRecords(d.proposals, { group: "pedidos" });
  const enacted = enactedBills(d);
  return {
    d,
    listaMeses: monthList,
    monthly: byMonth(d.proposals, monthList),
    groups: byGroup(d.proposals),
    pedidos: requests,
    requestTopics: byTopic(requests, { group: "pedidos" }),
    neighborhoods: byNeighborhood(d.proposals),
    recipients: byRecipient(d.proposals),
    pairs: memberPairs(d.proposals),
    viraram: enacted,
    funnel: legislativeFunnel(d),
  };
}

export type Overview = ReturnType<typeof compute>;
let cache: { d: Dataset; v: Overview } | null = null;

export function panorama(): Overview {
  const d = dataset();
  if (cache && cache.d === d) return cache.v;
  const v = compute(d);
  cache = { d, v };
  return v;
}

export function memberOverview(slug: string) {
  const p = panorama();
  const { d } = p;
  const theirs = d.proposals.filter((r) => r.memberAuthors.includes(slug));
  const requests = filterRecords(theirs, { group: "pedidos" });
  const topics = byTopic(requests, { author: slug, group: "pedidos" });
  const referenceTopic = new Map(p.requestTopics.map((t) => [t.slug, (t.n / Math.max(1, p.pedidos.length)) * 100]));
  const bills = filterRecords(theirs, { type: "Projetos-de-Lei-Ordinaria" });
  const enacted = p.viraram.filter((v) => v.bill.memberAuthors.includes(slug));

  const billsFilter: Filters = { author: slug, type: "Projetos-de-Lei-Ordinaria", law: true };
  const nBills = countBy(d.proposals, billsFilter, context(d));
  const coauthorship = theirs.filter((r) => r.memberAuthors.length > 1).length;
  return {
    deles: theirs,
    pedidos: requests,
    monthly: byMonth(theirs, p.listaMeses),
    groups: byGroup(theirs, { author: slug }),
    temas: topics,
    refTema: referenceTopic,
    neighborhoods: byNeighborhood(theirs, { author: slug }, 2),
    recipients: byRecipient(theirs),
    projetos: bills,
    viraram: enacted,
    filtroProjetosLei: billsFilter,
    nProjetosLei: nBills,
    coautoria: coauthorship,
  };
}
