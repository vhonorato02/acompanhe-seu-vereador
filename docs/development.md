# Development

This document explains how to change the portal safely. The
[README](../README.md) covers installation and the command list; read it
first.

## Working copy

```sh
node --version     # must print v26 (see .nvmrc)
npm ci             # exact versions from package-lock.json
npm run collect    # sample data when CAMARA_API_TOKEN is unset
npm run dev
```

The collector does not read `.env` files. A key exported in the shell is the
only way to collect real data locally. Sample builds label themselves on every
page and in `manifesto.json` (`"modo": "amostra"`); never deploy one.

## Project rules

`npm run lint` enforces rules that a formatter cannot:

| Rule | Reason |
| ---- | ------ |
| No comments in `.ts`, `.tsx` and `.mjs` sources, the root configuration files or `public/sw.js`. | Names and tests carry the meaning; prose belongs in `docs/`. |
| No explicit `any`. | Data from the council is validated with zod and typed from the schema. |
| No empty `catch` block. | Every failure is handled, reported or rethrown. |
| Reader-facing text lives only in `src/lib/content/`. Outside it, the lint rejects JSX text, the attributes `aria-label`, `aria-description`, `aria-roledescription`, `aria-valuetext`, `title`, `alt`, `placeholder` and `label` with literal text, the properties `label`, `title`, `description`, `heading`, `caption`, `placeholder` and `alt` with literal text, and any string with an accented letter. Strings compared with `===`, `!==`, `==` or `!=` are exempt, because they are data values, not copy. | One place to review, correct and translate every word the reader sees. Components import constants and small components from `src/lib/content/`. |
| `package.json` version equals `SITE.version` in `src/lib/site.ts`. | `/api/health` and the data files report the same version. |

Language conventions:

- Code, identifiers, log messages, commit messages and technical documents
  are in English.
- Interface text is Brazilian Portuguese.
- Public data keys, file names and URL paths are Portuguese
  (`proposicoes`, `/dados/manifesto.json`, `/vereadores/[slug]`). They are a
  public contract (see [data-format.md](data-format.md)) and do not change
  without a new major version.

## Where changes go

| Change | Location | Test |
| ------ | -------- | ---- |
| Response from the council API | `src/lib/council/schema.ts` | `tests/schema.test.ts`, `tests/client.test.ts` |
| Collection, checks, staged writes | `src/lib/collection/` | `tests/collection.test.ts`, `tests/exports.test.ts` |
| Topic, neighbourhood or recipient rules | `src/lib/content/`, `src/lib/data/derive.ts`, `src/lib/data/extraction.ts` | `tests/topics.test.ts`, `tests/neighborhoods.test.ts`, `tests/derive.test.ts` |
| Withheld summaries | `src/lib/content/omissions.ts` | `tests/withholdings.test.ts` |
| Filters, counts and lists | `src/lib/data/query.ts`, `src/lib/data/analysis.ts` | `tests/query.test.ts`, `tests/count-matches-list.test.ts` |
| Search | `src/lib/data/search.ts`, `src/app/api/busca/` | `tests/search.test.ts`, `e2e/search-resilience.spec.ts` |
| Pages and components | `src/app/`, `src/components/`, `src/styles/` | `e2e/journeys.spec.ts`, `e2e/quality.spec.ts` |
| Publisher identity | `src/lib/site.ts` | `tests/jsonld.test.ts` |
| Service worker | `public/sw.js` | `tests/sw-precache.test.ts`, `e2e/pwa.spec.ts` |

A change to a derivation rule must also update its public description on
`/metodologia`. A change to a public field must update
[data-format.md](data-format.md).

## Tests

```sh
npm test                 # Vitest, no network
npm run typecheck
npm run lint
```

End-to-end tests run against a production build on port 3100. The
Playwright configuration starts `next start -p 3100` itself unless a server is
already listening.

```sh
npm run build
npx playwright install chromium
npm run test:e2e -- --project=desktop-chromium --project=android-412
```

| Project | Device | Scope |
| ------- | ------ | ----- |
| `desktop-chromium` | 1440 × 900 | all tests |
| `android-412` | Pixel 7 | all tests |
| `samsung-360` | Galaxy S9+, 360 × 760 | all tests |
| `desktop-firefox` | Desktop Firefox | tests tagged `@cross` |
| `iphone-webkit` | iPhone 15 | tests tagged `@cross` |

Set `E2E_URL` to run the suite against a deployed address. Reports, traces
and screenshots are written to `e2e-artifacts/`.

## Visual review

`scripts/screenshots.mjs` captures pages at 360, 412 and 1440 px wide in the
light and dark schemes, and fails when a stylesheet or script does not load.

```sh
npm run e2e:server &
node scripts/screenshots.mjs http://localhost:3100 e2e-artifacts/design
node scripts/screenshots.mjs http://localhost:3100 e2e-artifacts/design "/,/sobre,/dados"
```

The third argument is a comma-separated list of routes; `{first}` stands for
the first member's profile. Review the images against
[reference/interface-principles.md](reference/interface-principles.md).

## Repository hygiene

`npm run verify:tree` checks every tracked file: strict UTF-8, valid JSON,
PNG signatures, no NUL bytes, and relative links in Markdown files that point
to tracked files. It reads `git ls-files`, so stage new files with `git add`
before running it.

Generated data (`data/generated/`, `public/dados/`, `public/fotos/`), build
output and test artefacts are ignored by Git and must not be committed.

## Before opening a pull request

1. `npm run lint && npm run typecheck && npm test`
2. `npm run build` and the end-to-end projects above.
3. `npm run verify:tree` after staging.
4. If the change affects what readers see, attach screenshots at 360 px and
   1440 px.
5. If the change is a lasting decision, add a record to
   [decisions/](decisions/README.md).
