# Architecture

This document describes how the portal is built and served. It covers the
build-time data model, rendering, the HTTP surface, security headers, the
service worker and the layout of the front end. The collector itself is
described in [collector.md](collector.md).

## Overview

The portal is a read-only Next.js application. It has no database, no user
accounts and no write path. All content comes from one file,
`data/generated/dataset.json`, which the collector writes before `next build`
runs. Pages, downloads and API responses in one deployment therefore always
describe the same collection run.

```
prebuild   scripts/collect.ts      -> data/generated/dataset.json
                                    -> public/dados/*  public/fotos/*
build      next build              -> static pages + server functions
runtime    Vercel                  -> serves pages, files and /api/*
```

## Runtime data access

`src/lib/data/load.ts` reads `data/generated/dataset.json` once per server
process and keeps the parsed value in memory. The module imports
`server-only`, so it cannot be bundled into client code.

Server functions on Vercel only contain the files Next.js can trace from the
code. The dataset is read with `readFileSync` at a computed path, which
tracing cannot see, so `next.config.ts` adds it explicitly:

```ts
outputFileTracingIncludes: { "/**": ["./data/generated/**"] }
```

Removing that entry makes every server-rendered page fail in production while
still working locally.

## Rendering

| Route                      | Rendering                                                            |
| -------------------------- | -------------------------------------------------------------------- |
| `/`                        | Static, built from the dataset.                                      |
| `/vereadores/[slug]`       | Static. `generateStaticParams` lists every sitting member.           |
| `/bairros/[slug]`          | Static. `generateStaticParams` lists every neighbourhood with data.  |
| `/proposicoes`, `/normas`  | Server-rendered on request. Filters are read from the query string.  |
| `/buscar`, `/comparar`     | Server-rendered on request.                                          |
| Editorial pages            | Static (`/sobre`, `/metodologia`, `/como-funciona`, `/dados`, ...).  |
| `/citar.txt`               | Static route handler (`dynamic = "force-static"`).                   |
| `/api/health`, `/api/busca`| Route handlers, never cached.                                        |

Filters for list pages live in the URL. A count on a profile or a chart links
to the list with the same filters, so the number and the list are produced by
the same function (`src/lib/data/query.ts`). `tests/count-matches-list.test.ts`
checks this property for recipients, co-authorship and enacted bills.

## Data modules

| Module                         | Responsibility                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `src/lib/data/types.ts`        | Dataset, record, member and type definitions.                                   |
| `src/lib/data/derive.ts`       | Text normalisation, slugs, number and year parsing, author matching, omissions. |
| `src/lib/data/extraction.ts`   | Neighbourhood, recipient, record group and originating bill extraction.         |
| `src/lib/data/topics.ts`       | Topic rules and matching.                                                       |
| `src/lib/data/enrichment.ts`   | `deriveFields`: all derived fields for one record.                              |
| `src/lib/data/analysis.ts`     | Aggregations: by month, group, topic, neighbourhood, recipient; co-authorship.  |
| `src/lib/data/query.ts`        | Filter parsing and the filtered list that backs every count.                    |
| `src/lib/data/search.ts`       | Search index and suggestion ranking.                                            |
| `src/lib/data/profile.ts`      | Member profile figures.                                                         |
| `src/lib/data/dashboard.ts`    | Home page figures.                                                              |
| `src/lib/data/csv.ts`          | CSV serialisation used by the exports.                                          |
| `src/lib/content/*`            | Editorial tables: aliases, neighbourhood variants, omissions, glossary, types.  |
| `src/lib/seo/jsonld.ts`        | Structured data for pages.                                                      |
| `src/lib/site.ts`              | Identity of the site and its maintainer. The only place for names and contacts. |

Every derived field is produced by deterministic rules over the official
summary. Given the same dataset, the site renders the same output. Rules are
covered by `tests/topics.test.ts`, `tests/neighborhoods.test.ts`,
`tests/derive.test.ts` and `tests/analysis.test.ts`.

Neighbourhoods with fewer than `MIN_NEIGHBORHOOD` (3) matching records are not
listed on their own, to avoid presenting single, possibly misread mentions as
a pattern.

## HTTP surface

### `/api/health`

Returns, with `Cache-Control: no-store`:

```json
{ "ok": true, "version": "1.0.0", "sha": "<12 chars>", "collectedAt": "<ISO 8601>", "proposals": 0 }
```

`sha` is `VERCEL_GIT_COMMIT_SHA`, or `GIT_COMMIT_SHA`, or `local`, truncated
to 12 characters. `collectedAt` equals `execucao.coletadoEm` in the manifest
of the same deployment. Monitoring compares the two.

### `/api/busca?q=`

Returns search suggestions for a query of 2 to 120 characters, with
`Cache-Control: private, no-store`. The query string is validated by a strict
schema: a `q` longer than 120 characters or any other parameter is answered
with `400` and `{"error":"invalid_query"}`. A query shorter than 2 characters
returns an empty result. Each client address may make 120 requests per minute
per function instance; further requests get `429` with `Retry-After`. Every
response carries `RateLimit-Limit`, `RateLimit-Remaining` and
`RateLimit-Reset`. The handler does not log or store queries or addresses.

### `/citar.txt`

A plain-text guide for citing the portal, with the totals and the collection
time of the deployment.

### Robots

`robots.ts` disallows `/api/` and `/buscar`. Every `/api/*` response also
carries `X-Robots-Tag: noindex, nofollow`.

## Security headers

`next.config.ts` sets, on every response:

| Header                       | Value                                              |
| ---------------------------- | -------------------------------------------------- |
| `X-Content-Type-Options`     | `nosniff`                                          |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                  |
| `X-Frame-Options`            | `DENY`                                             |
| `Permissions-Policy`         | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` |
| `X-Permitted-Cross-Domain-Policies` | `none`                                      |
| `Strict-Transport-Security`  | `max-age=63072000; includeSubDomains`              |
| `Cross-Origin-Opener-Policy` | `same-origin`                                      |

In production builds a Content Security Policy is added:

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self';
frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';
worker-src 'self'
```

The policy allows no third-party origin. The site loads no external fonts,
scripts, analytics or images; portraits are copied into the deployment by the
collector. `'unsafe-inline'` is required for the inline theme script that
prevents a flash of the wrong colour scheme and for the scripts Next.js
inlines. A nonce-based policy would make every page dynamic; the portal
renders no user-supplied markup, so the static build is kept. The
`X-Powered-By` header is disabled.

## Error reporting

`src/instrumentation.ts` implements `onRequestError`. Every unhandled server
error is written to the runtime log as one JSON line with `event`
`request_failed`, the method, the path without its query string, the route,
the Vercel request identifier, the error digest, name and message. Clients
receive Next.js's generic error page, never a stack trace. Rate-limit
rejections are logged once per client and window as `rate_limited`, without
the address.

## Service worker

`public/sw.js` is registered only in production, by
`src/components/RegisterServiceWorker.tsx`. It is served with
`Cache-Control: no-cache` so browsers check for a new version on every load.

| Request                                   | Strategy                                          |
| ----------------------------------------- | ------------------------------------------------- |
| Page navigation                           | Network only. Offline: the precached `/offline.html`. |
| `/_next/static/*`, `/icones/*`, `/marca/*`, icons | Cache first, filled on first use.         |
| Everything else (data, API, photos)       | Not intercepted.                                  |

The cache name is `acompanhe-v3`. On activation, every other cache whose name
starts with `acompanhe-` is deleted. Data is never cached, so a resident
without connectivity sees a notice instead of outdated counts presented as
current. `tests/sw-precache.test.ts` checks that every precached file exists.

Change the version constant in `sw.js` whenever the precache list or the
caching rules change.

## Front end

### Components

| Component                    | Purpose                                                    |
| ---------------------------- | ---------------------------------------------------------- |
| `Navigation`, `AppMenu`      | Header, primary navigation and the mobile menu.            |
| `SearchBox`                  | Search field with suggestions from `/api/busca`.           |
| `RecordListPage`, `Item`     | Filtered list of records and one record card.              |
| `MemberDashboard`, `MemberPortrait` | Member profile figures and portrait.                |
| `NeighborhoodList`           | Neighbourhood index.                                       |
| `charts/Charts`, `charts/NetworkChart` | SVG charts, each with a table or list equivalent. |
| `guide/CouncilGuide`         | Explanation of the council's role and glossary.            |
| `Source`, `Contact`, `PageActions` | Source attribution, contact block, share and print.  |
| `JsonLd`                     | Structured data output.                                    |
| `Icon`                       | Inline SVG icon set.                                       |

### Styles

Styles are plain CSS. `src/app/globals.css` imports the files in
`src/styles/`, split by concern: `foundation` (tokens, reset, typography),
`navigation`, `menu`, `footer`, `home`, `lists`, `records`, `filters`,
`members`, `metrics`, `charts`, `stories`, `articles` and `preferences`.
Colours are custom properties defined for light and dark schemes.
`tests/tokens.test.ts` checks that every `var(--token)` in use is defined and
that portraits are never desaturated with a CSS filter. Colour contrast is
checked by axe-core in both schemes in `e2e/quality.spec.ts`.

The theme is read from `localStorage` (key `asv-theme`) by a small inline
script before the first paint (`src/lib/theme.ts`). The automatic mode removes
the key. The choice never leaves the browser.

### Accessibility requirements

- A skip link is the first focusable element on every page.
- Every chart has a textual or tabular alternative with the same values.
- Every interactive element is reachable and operable with the keyboard, with
  a visible focus indicator.
- The menu is a native modal `<dialog>` and closes with `Escape`.
- Pages pass axe-core with the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and
  `wcag22aa` rule sets, in light and dark schemes; the end-to-end suite fails
  otherwise.

The full set of interface rules is in
[reference/interface-principles.md](reference/interface-principles.md).
