# Acompanhe seu Vereador

Acompanhe seu Vereador is a public, non-partisan guide to the legislative
activity of the Municipal Council of Pindamonhangaba (São Paulo, Brazil). It is
maintained by the Observatório Social do Brasil – Pindamonhangaba, a member of
the Observatório Social do Brasil network.

The portal answers three questions for any resident:

1. What did a given council member file, and when?
2. What was requested for a given neighbourhood?
3. Where is the official document behind each number?

Every count on the site leads to the list of documents that produces it, and
every document links to its record on the council's website. The user interface
is written in Brazilian Portuguese. Source code, identifiers and technical
documentation are written in English.

- Public portal: <https://acompanhe-seu-vereador.vercel.app>
- Maintainer: <https://pindamonhangaba.sistemaosb.com.br>
- Network identity charter: <https://www.osbrasil.org.br/carta-de-identidade/>

## Contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Commands](#commands)
- [Repository layout](#repository-layout)
- [How data flows](#how-data-flows)
- [Public interfaces](#public-interfaces)
- [Verification](#verification)
- [Deployment and rollback](#deployment-and-rollback)
- [Documentation](#documentation)
- [Licence](#licence)

## Requirements

| Tool    | Version                   | Notes                                       |
| ------- | ------------------------- | ------------------------------------------- |
| Node.js | 24.x (see `.nvmrc`)       | Enforced through `engines` in package.json. |
| npm     | the one shipped with Node | Install with `npm ci` only.                 |
| Git     | any recent version        | `verify:tree` reads `git ls-files`.         |

No database, object store or container runtime is needed. Data comes from the
council's open-data API and is written to plain files at build time.

## Quick start

```sh
git clone https://github.com/vhonorato02/acompanhe-seu-vereador.git
cd acompanhe-seu-vereador
npm ci
npm run collect
npm run dev
```

Open the address printed by Next.js (normally <http://localhost:3000>).

Without `CAMARA_API_TOKEN` the collector loads the recorded sample in
`fixtures/camara-amostra.json`. The site then shows a small, clearly labelled
sample and the manifest reports `"modo": "amostra"`. A sample build must never
be deployed. The production collector refuses to run without a token.

To work with real data, request a citizen API key from the council (see
[docs/reference/council-api.md](docs/reference/council-api.md)) and export it
in the shell that runs the collector. The collector is a plain Node.js script
and does not read `.env` files:

```sh
read -rs CAMARA_API_TOKEN    # paste the key; it is not echoed or kept in history
export CAMARA_API_TOKEN
npm run collect
```

`.env.example` lists the only variable a local collection needs.

## Configuration

All configuration is read from environment variables. Nothing secret is stored
in the repository.

| Variable                 | Used by           | Meaning                                                                                                   |
| ------------------------ | ----------------- | --------------------------------------------------------------------------------------------------------- |
| `CAMARA_API_TOKEN`       | collector         | Council API key. Absent: sample data (development only). Required when `VERCEL_ENV=production`.           |
| `COLLECT_FULL`           | collector         | `1` forces a full collection instead of an incremental one.                                               |
| `VERCEL_ENV`             | collector         | Set by Vercel. `production` enables the production safeguards described in the collector documentation. |
| `VERCEL_GIT_COMMIT_SHA`  | `/api/health`     | Set by Vercel. Reported as the published revision.                                                        |
| `E2E_URL`                | Playwright        | Runs the end-to-end suite against a deployed URL instead of a local server.                               |
| `VERCEL_DEPLOY_HOOK_URL` | `refresh-data` CI | GitHub Actions secret. When present, the scheduled refresh calls this hook.                               |

Site identity (name, maintainer, contact, CNPJ, address and links) lives in
`src/lib/site.ts` and nowhere else.

## Commands

| Command                     | What it does                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run collect`           | Collects data and writes `data/generated/` and `public/dados/`.                            |
| `npm run dev`               | Starts the development server.                                                             |
| `npm run build`             | Runs `collect` (as `prebuild`) and then `next build`.                                      |
| `npm start`                 | Serves a production build.                                                                 |
| `npm run lint`              | Project rules: no comments, no `any`, no empty `catch`, version in sync.                   |
| `npm run typecheck`         | `tsc --noEmit` in strict mode.                                                             |
| `npm test`                  | Unit, contract and collector integration tests (Vitest).                                   |
| `npm run test:e2e`          | End-to-end, accessibility and SEO tests (Playwright and axe).                              |
| `npm run e2e:server`        | Serves the build on port 3100 for end-to-end tests.                                        |
| `npm run audit:production`  | Downloads the published data and checks its internal consistency.                          |
| `npm run audit:heuristics`  | Reviews text classification and personal-data patterns in published data.                  |
| `npm run reconcile:powerbi` | Compares 2025 counts with the historical Power BI report.                                  |
| `npm run verify:tree`       | Checks tracked files: UTF-8, valid JSON, PNG headers and relative links in Markdown files. |

## Repository layout

```
.github/            CI workflows, issue template, security policy
data/generated/     dataset.json produced by the collector (not tracked)
docs/               technical documentation, decisions and references
e2e/                Playwright specifications
fixtures/           recorded API sample used without a token
public/             static assets; public/dados and public/fotos are generated
scripts/            command-line entry points (collect, lint, audits)
src/app/            Next.js routes, pages and API handlers
src/components/     React components
src/lib/council/    API client, response schemas, origin and photo checks
src/lib/collection/ collection pipeline, staged writes and public exports
src/lib/content/    editorial tables: aliases, neighbourhoods, omissions, types
src/lib/data/       normalisation, filtering, search and statistics
src/lib/seo/        structured data (JSON-LD)
src/styles/         CSS split by concern
tests/              Vitest suites
```

## How data flows

```
Council open-data API
        │  HTTPS, one request per second, validated with zod
        ▼
scripts/collect.ts ── src/lib/collection/collect.ts
        │  normalise, apply omissions, check plausibility,
        │  write everything to a staging directory
        ▼
data/generated/dataset.json   public/dados/*.json|csv   public/fotos/*
        │  published together, or not at all
        ▼
next build ── static and server-rendered pages read the dataset
        ▼
Vercel deployment (pages, downloads and API share one revision)
```

Collection runs inside every production build. When any check fails, the build
fails and Vercel keeps serving the previous deployment. Stale but correct data
is preferred to fresh but broken data. The full pipeline is described in
[docs/collector.md](docs/collector.md).

All classification on the site (topic, neighbourhood, recipient, the link
between a bill and the law it became) uses deterministic text rules kept in
`src/lib/content/` and `src/lib/data/`. The rules are listed on the public
methodology page and are covered by tests. No statistical or generative model
is involved.

## Public interfaces

| Path                      | Content                                                         |
| ------------------------- | --------------------------------------------------------------- |
| `/dados/manifesto.json`   | Source, scope, collection run and totals.                       |
| `/dados/proposicoes.json` | Proposals (JSON). CSV variant: `/dados/proposicoes.csv`.        |
| `/dados/normas.json`      | Enacted measures (JSON). CSV variant: `/dados/normas.csv`.      |
| `/dados/vereadores.json`  | Sitting council members.                                        |
| `/dados/tipos.json`       | Document types collected.                                       |
| `/api/health`             | `{ ok, version, sha, collectedAt, proposals }`, never cached.   |
| `/api/busca?q=`           | Search suggestions, 2 to 120 characters, never cached.          |
| `/citar.txt`              | Plain-text citation guide with the current totals.              |

Field names in public files are Portuguese and form a stable contract. They are
documented in [docs/data-format.md](docs/data-format.md). Internal identifiers
may change; public keys, file names and URLs may not change without a new
major version.

## Verification

Run the same gates as continuous integration before every push:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npx playwright test --project=desktop-chromium --project=android-412
```

The cross-browser projects (`desktop-firefox`, `iphone-webkit`) run the tests
tagged `@cross`. Install those browsers with `npx playwright install firefox
webkit`. To test a deployed instance:

```sh
E2E_URL=https://acompanhe-seu-vereador.vercel.app npx playwright test --project=desktop-chromium
```

After a production release, run `npm run audit:production`. It must end with
`OK` and leaves a report in `.tmp-audit/production-audit.json`.

## Deployment and rollback

Production is a Vercel project connected to the `main` branch. A push to
`main`, a deploy-hook call or the scheduled refresh starts a build. That build
collects fresh data. The operating procedures (scheduled refresh, freshness
monitoring, incident response, rollback, key rotation) are in
[docs/operations.md](docs/operations.md).

## Documentation

| Document                                                     | Audience              |
| ------------------------------------------------------------ | --------------------- |
| [docs/README.md](docs/README.md)                             | Index of all documents |
| [docs/architecture.md](docs/architecture.md)                 | Developers            |
| [docs/collector.md](docs/collector.md)                       | Developers, operators |
| [docs/data-format.md](docs/data-format.md)                   | Data users            |
| [docs/operations.md](docs/operations.md)                     | Operators             |
| [docs/development.md](docs/development.md)                   | Contributors          |
| [docs/guia-do-observatorio.md](docs/guia-do-observatorio.md) | Observatory volunteers (Portuguese) |
| [.github/SECURITY.md](.github/SECURITY.md)                   | Security researchers  |

## Licence

The software is released under the [MIT licence](LICENSE). Legislative records
are public information published by the Municipal Council of Pindamonhangaba
and keep their original attribution. The name and logo of the Observatório
Social do Brasil – Pindamonhangaba are not covered by the software licence.
