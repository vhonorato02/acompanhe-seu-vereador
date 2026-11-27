# Power BI reconciliation

An earlier Power BI report, maintained by hand, gave counts of council
activity per member and per type. Its edition of 2026-08-24 serves as an
independent check of the portal's collection. This document records the
comparison and how to repeat it.

## Counting rule

The Power BI report counted **authorships**: a document signed by three
members counted three times. The portal counts **documents**: the same
document counts once in the city total and once on each author's profile.
Both rules are shown below.

## Result

The comparison was run on 2026-10-24 over the eleven sitting members.

| Ano              | Tipo | Power BI (soma por vereador) | API: soma por vereador | API: documentos distintos |
| ---------------- | ---- | ---------------------------: | ---------------------: | ------------------------: |
| 2025             | Moç  |                          437 |                    437 |                       371 |
| 2025             | Emd  |                          624 |                    624 |                       472 |
| 2025             | Ind  |                        4,499 |                  4,499 |                     4,482 |
| 2025             | PLO  |                          347 |                    347 |                       328 |
| 2025             | PR   |                           54 |                     54 |                        29 |
| 2025             | Req  |                        3,146 |                  3,146 |                     3,075 |
| 2025             | PDL  |                           38 |                     38 |                        35 |
| 2026 (até 24/08) | Moç  |                          226 |                    230 |                       210 |
| 2026 (até 24/08) | Emd  |                           68 |                     69 |                        61 |
| 2026 (até 24/08) | Ind  |                        3,773 |                  3,815 |                     3,815 |
| 2026 (até 24/08) | PLO  |                          182 |                    187 |                       146 |
| 2026 (até 24/08) | PR   |                           16 |                     17 |                         6 |
| 2026 (até 24/08) | Req  |                        1,964 |                  2,003 |                     1,968 |
| 2026 (até 24/08) | PDL  |                           13 |                     14 |                        14 |

Abbreviations: Moç moções, Emd emendas, Ind indicações, PLO projetos de lei
ordinária, PR projetos de resolução, Req requerimentos, PDL projetos de
decreto legislativo.

## Reading the result

- **2025** matches exactly in all seven types when authorships are summed. The
  portal's collection and author matching reproduce the earlier report.
- **2026** differs by 1 to 42 per type, always with the API higher. The
  comparison does not establish the cause of each difference. Records
  published late, or added to the API after the report was compiled, would
  produce this pattern; that has not been verified record by record.
- The gap between the last two columns is co-authorship. In 2025, 347
  authorships of ordinary bills correspond to 328 distinct bills.

## Repeating the comparison

```sh
npm run collect                 # with CAMARA_API_TOKEN set, for real data
npm run reconcile:powerbi       # or: npm run reconcile:powerbi -- path/to/proposicoes.json
```

The script (`scripts/reconcile-powerbi.ts`) holds the Power BI figures and the
mapping from the eleven names used in the report to the portal's member slugs.
It prints the table above for the given file. The API columns change as the
council edits its records; the Power BI column does not.
