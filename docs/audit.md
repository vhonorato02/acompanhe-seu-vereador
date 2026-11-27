# Audit: open findings and action plan

This document lists the known risks and open questions of the portal, each
with its evidence, the decision it needs and the steps that close it. Any
maintainer can execute it. Items are ordered by impact on the reader.

Re-run the checks in [Verifying the findings](#verifying-the-findings) before
acting on a number: figures below describe the dataset collected on
2026-11-26 and change with every collection.

## A1. Personal data in published summaries

**Finding.** `npm run audit:heuristics` lists summaries that are not withheld
but match personal-data patterns. On the 2026-11-26 dataset it reports 14
summaries containing a telephone number.

**Risk.** A summary is reproduced as the council publishes it. Republishing a
private person's telephone number is processing of personal data under the
LGPD (Lei nº 13.709/2018) and needs a lawful basis and a necessity
assessment.

**Decision needed.** Editorial, by the Observatory's coordination: for each
hit, whether the number belongs to a public body (no action) or to a private
person (withhold).

**Steps.**

1. Run `npm run audit:heuristics > .tmp-audit/heuristics.md`.
2. Review each telephone, e-mail, CPF and health hit with the coordination.
3. For each summary to withhold, add an entry to
   `src/lib/content/omissions.ts` as described in
   [data-format.md](data-format.md#withheld-summaries).
4. Run `npm test` (`tests/withholdings.test.ts`) and publish.
5. Run the heuristics again and confirm the withheld records no longer appear.

## A2. Anti-bot challenge at the council's server

**Finding.** The council's web server can answer API requests with a
`Bot Verification` page instead of JSON. The collector detects it and aborts
with the `blocked` kind (see
[reference/council-api.md](reference/council-api.md)).

**Risk.** While blocked, no collection succeeds. The portal keeps serving the
previous deployment, and `data-watch` opens a `stale-data` issue after 26
hours.

**Steps.**

1. When `refresh-data` fails with `blocked`, wait for the next attempt.
2. If the block lasts a day, ask the council's IT department to allow the
   collector's requests (Vercel build machines), quoting the error text.
3. Do not add browser automation or challenge solving to the collector.

## A3. Records without a recognisable year

**Finding.** Some titles do not follow the pattern `Tipo nº N/AAAA`, so their
`numero` and `ano` are `null`. `src/lib/data/query.ts` excludes them when a
year filter is set. The methodology page states how many there are.

**Risk.** A reader who filters by year sees a slightly lower count than the
council's own listing for that year.

**Decision needed.** Technical: whether to fall back to the year of the
publication date when the title has none.

**Steps, if the fallback is adopted.**

1. In `src/lib/data/query.ts`, compare the filter year with
   `record.year ?? yearOf(record.date)`.
2. Add a case to `tests/query.test.ts` and to
   `tests/count-matches-list.test.ts`.
3. Describe the rule in `/metodologia` (section 7) and in
   [data-format.md](data-format.md).

## A4. Differences from the earlier Power BI report

**Finding.** For 2026 up to 2026-08-24, counts per type differ from the
hand-maintained Power BI report by 1 to 42, always with the API higher. The
2025 figures match. The cause of each difference is not established (see
[reference/power-bi-reconciliation.md](reference/power-bi-reconciliation.md)).

**Steps.**

1. Pick the type with the largest difference.
2. Filter its records for the period in the CSV from `/dados`.
3. Compare record by record with the council's site and record the cause in
   the reconciliation document.

## A5. Bootstrapping a new instance

**Finding.** The totals check compares a new collection with the manifest
published at `SITE.url`. A new instance has no manifest, so its first
production build fails.

**Steps.** Follow [operations.md](operations.md#bringing-up-a-new-instance),
step 3. The temporary commit must be reverted immediately after the first
deployment.

## A6. Alert semantics

**Finding.** `data-watch` opens or updates the `stale-data` issue for any
entry in `execucao.avisos`, not only for stale data.

**Rule.** A warning must describe a condition that someone can act on.
Permanent properties of the source belong on `/metodologia`, not in
`execucao.avisos`; otherwise the issue never closes and stops being read.

**Steps when adding a warning.**

1. Confirm the condition is transient and actionable.
2. Document it in the warnings table of [collector.md](collector.md).
3. Confirm the issue closes after a collection without the condition.

## Verifying the findings

```sh
npm ci
npm run lint && npm run typecheck && npm test
npm run audit:production
npm run audit:heuristics
npm run reconcile:powerbi
git add -A && npm run verify:tree
```

`audit:production` must print `[audit] OK`. The other two print reports for a
human to read; see [operations.md](operations.md#audits).
