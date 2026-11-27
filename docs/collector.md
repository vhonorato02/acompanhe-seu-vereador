# Collector

The collector downloads the council's open data, checks it, and writes every
file the site needs. It runs as `npm run collect` and, through `prebuild`,
before every `next build`. This document describes what it does, in order,
and every condition under which it refuses to publish.

Source files:

| File                                | Role                                                     |
| ----------------------------------- | -------------------------------------------------------- |
| `scripts/collect.ts`                | Command-line entry point: environment, client, exit code. |
| `src/lib/collection/collect.ts`     | The pipeline (`collectDataset`).                         |
| `src/lib/collection/scope.ts`       | Collection period, legislation types, refresh windows.   |
| `src/lib/collection/staged-files.ts`| All-or-nothing file publication.                         |
| `src/lib/collection/exports.ts`     | Public JSON and CSV files.                               |
| `src/lib/council/client.ts`         | HTTP client for the council API.                         |
| `src/lib/council/schema.ts`         | Response schemas (zod) and unknown-field detection.      |
| `src/lib/council/origin.ts`         | Allowed origins for links and photos.                    |
| `src/lib/council/photos.ts`         | Portrait download and validation.                        |

Tests: `tests/collection.test.ts` runs the whole pipeline against simulated
API responses, including every failure listed below. `tests/client.test.ts`,
`tests/schema.test.ts` and `tests/photo.test.ts` cover the lower layers.

## Principle

A build either publishes a complete, checked dataset or fails. When it fails,
Vercel keeps serving the previous deployment. Data that is a few hours old but
correct is always preferred to data that is fresh but incomplete.

## Environment

| Variable           | Effect                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `CAMARA_API_TOKEN` | API key. Leading and trailing spaces are removed. Absent: sample mode. |
| `VERCEL_ENV`       | `production` turns on the production safeguards.                       |
| `COLLECT_FULL`     | `1` forces a full collection.                                          |

The collector does not read `.env` files. Export the variables in the shell
or set them in the Vercel project.

The production safeguards are:

1. a missing token is an error instead of a fallback to the sample;
2. the new totals are compared with the manifest currently published at
   `SITE.url/dados/manifesto.json` (see [Totals check](#totals-check)).

## Exit status

`npm run collect` exits with status 0 after publishing, or prints
`[collect] FAILED: <message>` and exits with status 1. Every progress line is
prefixed with `[collect]`. Warnings are printed as `[collect] warning: ...`
and are also stored in the manifest.

## Modes

| Mode          | When                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------ |
| `amostra`     | No token. Reads `fixtures/camara-amostra.json`. Development only; refused in production.   |
| `incremental` | A valid cache exists, its last full collection is less than 30 days old and `COLLECT_FULL` is not `1`. |
| `completo`    | Otherwise.                                                                                 |

The manifest field `execucao.modo` reports the mode. Internally the values are
`sample`, `incremental` and `full`.

A full collection reads every page of every type, back to the start of the
scope. An incremental collection starts from the cached records and reads
pages, newest first, until it reaches records published more than 45 days
before the most recent cached record. The 45-day overlap picks up corrections
the council makes to recent records. Records the council deletes are only
noticed by a full collection, which is why one runs at least every 30 days.

## Cache

| Path                                         | Content                                               |
| -------------------------------------------- | ----------------------------------------------------- |
| `.next/cache/acompanhe/collection.json`      | Raw in-scope records per type and the time of the last full collection. |
| `.next/cache/acompanhe/photos/`              | Downloaded portraits, named `<slug>-<hash>.<ext>`.    |

Vercel restores `.next/cache` between builds of the same project, which is
what makes incremental collections possible in production. The cache has a
format version (currently 2). A cache that is missing, unreadable or in an
older format is ignored: the run becomes a full collection and records a
warning. Deleting the directory is always safe.

## Pipeline

### 1. Council members

`vereadores` returns the sitting members. The response must match the schema
and contain between 9 and 21 members. Each member gets a slug derived from the
parliamentary name. Two members with the same slug stop the run.

### 2. Types

`proposicoes_tipos` lists the proposal types and `legislacoes_tipos` the
legislation types. Each list must parse and must not be empty. Of the
legislation types, only these are kept:

| Contract                  | Meaning                               |
| ------------------------- | ------------------------------------- |
| `Leis-Ordinarias`         | Ordinary laws                         |
| `Leis-Complementares`     | Complementary laws                    |
| `Emendas-a-Lei-Organica`  | Amendments to the municipal charter   |
| `Resolucoes`              | Resolutions                           |
| `Decretos-Legislativos`   | Legislative decrees                   |

### 3. Records

For each type, the collector requests `proposicoes` or `legislacoes` with
`type=<contract>` and `pagina=1, 2, ...`. For every page:

1. The response is checked against the schema. Every record needs a
   `YYYY-MM-DD hh:mm:ss` date, a title, a summary, an authorship string and a
   link on the council's own domain.
2. The record identifier is the number in its official link. A record without
   one is skipped with a warning.
3. A record is in scope if it was published on or after 2025-01-01, or if the
   year in its title is 2025 or later. Records out of scope are dropped.
4. When the same identifier appears more than once, the last version read is
   kept.

Paging stops at the first empty page, at the first page whose records all
predate 2025-01-01, or, in incremental mode, at the first page whose records
all predate the overlap cut-off.

### 4. Portraits

For each member, the portrait URL from the API is validated and downloaded:

- the URL must use `https`, the host `www.pindamonhangaba.sp.leg.br` or
  `pindamonhangaba.sp.leg.br`, no port, no credentials, and a path ending in
  `.jpg`, `.jpeg`, `.png` or `.webp`;
- redirects are refused and the request times out after 15 seconds;
- the response must be HTTP 200 with an `image/jpeg`, `image/png` or
  `image/webp` content type, at most 5 MiB (checked on the header and while
  reading), not empty, and its first bytes must match the declared format.

A portrait younger than 30 days in the cache is reused. Otherwise the
collector waits 1.1 seconds and downloads it. The file is published as
`public/fotos/<slug>.<ext>`.

A portrait that fails any check does not stop the run. The member page shows
the name only, and the manifest records the warning
`Foto de <nome> indisponível na fonte oficial; a página mostra só o nome.`

### 5. Normalisation

Raw records become `LegislativeRecord` (proposals) and `EnactedMeasure`
(legislation) values: number and year are parsed from the title, authors are
split and matched to sitting members through `src/lib/content/aliases.ts`, and
records listed in `src/lib/content/omissions.ts` have their summary replaced
(see [data-format.md](data-format.md#withheld-summaries)). Records are sorted
by publication date (newest first), then type, then identifier, so two runs
over the same source produce the same records in the same order.

### 6. Checks before publishing

See [Refusal conditions](#refusal-conditions) and [Warnings](#warnings).

### 7. Publication

Every output file is first written to a staging directory,
`.collection-tmp-<pid>-<start time>`, at the repository root:

- `data/generated/dataset.json`;
- `public/dados/` (see [data-format.md](data-format.md));
- `public/fotos/`;
- the new cache.

Only after all files are written are they renamed into place. Any error
before that point deletes the staging directory and leaves the previous files
untouched.

## Totals check

In production, after collecting, the collector downloads the manifest of the
deployment currently serving the site (15-second timeout) and compares totals.

| Published manifest                              | Result |
| ----------------------------------------------- | ------ |
| `404`, or a manifest in `amostra` mode           | First publication: the check is skipped and the log says so. |
| Readable, with numeric totals                   | The run stops if proposals or enacted measures fell by more than 10% while the published number was above 20. |
| Any other HTTP status, network failure, invalid JSON or totals that are not numbers | The run stops with the kind `plausibility`. |

The check has no override. A fork must change `SITE.url` in
`src/lib/site.ts`, or it will compare itself with this portal.

## Refusal conditions

Every refusal is a `CollectionError` with a kind. The build fails and nothing
is published.

| Kind           | Condition                                                                            |
| -------------- | ------------------------------------------------------------------------------------ |
| `empty`        | No token in production. Empty response body (usually an invalid token).             |
| `blocked`      | The response still contains an anti-bot challenge (`Bot Verification` or `lsrecap`) after three attempts. |
| `http`         | Any status other than 200, after retries for 429 and 5xx.                            |
| `network`      | Timeout, DNS or connection failure after three attempts.                             |
| `format`       | A response is not JSON or does not match its schema; a link leaves the official domain; two members share a slug. |
| `plausibility` | Fewer than 9 or more than 21 members.                                                |
| `plausibility` | An empty type list.                                                                  |
| `plausibility` | An empty first page for a type that had records in the cache.                        |
| `plausibility` | A page of 5 or more records with no identifier not seen before (pagination loop).    |
| `plausibility` | 1,500 pages read for one type.                                                       |
| `plausibility` | In a full collection, a type with more than 20 cached records lost more than 10%.    |
| `plausibility` | No proposals in scope at all.                                                        |
| `plausibility` | The totals check fails.                                                              |

## Warnings

Warnings do not stop the run. Each one names a problem in the published data
and the action that solves it. They are written in Portuguese because they are
shown to readers on the methodology page (`/metodologia`) and published in
`execucao.avisos`. Monitoring opens an issue while the published manifest
carries any warning and closes it on the first clean run (see
[operations.md](operations.md#freshness-monitoring)). The texts live in
`COLLECTION_WARNINGS` (`src/lib/content/collection.ts`); repeated warnings are
published once.

| Key                    | Condition                                                         | Action |
| ---------------------- | ----------------------------------------------------------------- | ------ |
| `newFields`            | The API sent fields that `schema.ts` does not know.               | Review them and add them to `src/lib/council/schema.ts`. Until then they are ignored. |
| `memberWithoutRecords` | A member in office matched no authorship.                         | Usually a new parliamentary name: add the spelling to `src/lib/content/aliases.ts`. |
| `futureDates`          | Records published more than one day in the future.                | Check them at the source and report them to the council. |
| `recordWithoutId`      | A record had no numeric identifier in its link and was skipped.   | Report it to the council. |
| `photoUnavailable`     | A portrait was rejected (see [Portraits](#4-portraits)).          | Check the photo address on the council's site. |

Conditions that do not affect the published data are only logged with the
`[collect]` prefix: a run in sample mode, and a cache that is unreadable or
has an outdated shape, which turns the run into a full collection.

## API client

`CouncilClient` (`src/lib/council/client.ts`):

- sends `GET https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php`
  with `keysoft=<token>` and `call=<name>` in the query string;
- waits at least 1 second between requests (1.1 seconds by default);
- refuses redirects and aborts a request after 40 seconds;
- makes up to three attempts, retrying only network errors, HTTP 429, HTTP
  5xx and anti-bot challenges;
- after a 429 waits for `Retry-After` (30 seconds when absent, at most
  60 seconds); after a network error or 5xx backs off 2 and 4 seconds plus up
  to 0.5 second of jitter;
- after an anti-bot challenge waits 90 and then 240 seconds and doubles the
  interval between requests for the rest of the run, up to 8.8 seconds. The
  challenge is never solved or bypassed;
- identifies itself with the user agent built in `src/lib/site.ts` from the
  organization, the contact address and the repository:
  `AcompanheSeuVereador/<version> (Observatorio Social do Brasil - Pindamonhangaba; <contact e-mail>; +<repository>)`.

The token travels in the URL, as the API requires. Error messages name the
call and parameters but never the URL. Never paste request URLs from a
debugger or proxy into issues or chat; they contain the key.

The request count and duration of each run are stored in
`execucao.requisicoes` and `execucao.duracaoMs`. Because of the 1-second
interval between requests, a run lasts at least about one second per request.

## Running it

```sh
npm run collect                  # sample mode, no network
read -rs CAMARA_API_TOKEN && export CAMARA_API_TOKEN
npm run collect                  # incremental or full
COLLECT_FULL=1 npm run collect   # forced full collection
```

After a run, `public/dados/manifesto.json` shows the mode, warnings and totals.
To check a run against the published portal, use `npm run audit:production`
(see [operations.md](operations.md#audits)).
