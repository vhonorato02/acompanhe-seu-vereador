import "server-only";
import { context, legislativeFunnel, months, memberPairs, byNeighborhood, MIN_MEMBER_NEIGHBORHOOD, byRecipient, byGroup, byMonth, byTopic, enactedBills } from "./analysis";
import { dataset } from "./load";
import { countBy, filterRecords, type Filters } from "./query";
import type { Dataset } from "./types";

function compute(d: Dataset) {
  const monthList = months(d.scope.start, d.run.collectedAt);
  const requests = filterRecords(d.proposals, { group: "pedidos" });
  const enacted = enactedBills(d);
  return {
    d,
    monthList,
    monthly: byMonth(d.proposals, monthList),
    groups: byGroup(d.proposals),
    requests,
    requestTopics: byTopic(requests, { group: "pedidos" }),
    neighborhoods: byNeighborhood(d.proposals),
    recipients: byRecipient(d.proposals),
    pairs: memberPairs(d.proposals),
    enacted,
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
  const referenceTopic = new Map(p.requestTopics.map((t) => [t.slug, (t.n / Math.max(1, p.requests.length)) * 100]));
  const bills = filterRecords(theirs, { type: "Projetos-de-Lei-Ordinaria" });
  const enacted = p.enacted.filter((v) => v.bill.memberAuthors.includes(slug));

  const billsFilter: Filters = { author: slug, type: "Projetos-de-Lei-Ordinaria", law: true };
  const nBills = countBy(d.proposals, billsFilter, context(d));
  const coauthored = theirs.filter((r) => r.memberAuthors.length > 1).length;
  return {
    records: theirs,
    requests,
    monthly: byMonth(theirs, p.monthList),
    groups: byGroup(theirs, { author: slug }),
    topics,
    referenceTopic,
    neighborhoods: byNeighborhood(theirs, { author: slug }, MIN_MEMBER_NEIGHBORHOOD),
    recipients: byRecipient(theirs),
    bills,
    enacted,
    billsFilter,
    nBills,
    coauthored,
  };
}
