# Operations

This document is the runbook for the production portal. It covers how data is
refreshed, how freshness is monitored, how to check a release, what to do when
something fails, and how to roll back. The collector it relies on is described
in [collector.md](collector.md).

Production:

| Item             | Value                                                         |
| ---------------- | ------------------------------------------------------------- |
| Site             | <https://acompanhe-seu-vereador.vercel.app>                   |
| Health           | <https://acompanhe-seu-vereador.vercel.app/api/health>        |
| Manifest         | <https://acompanhe-seu-vereador.vercel.app/dados/manifesto.json> |
| Hosting          | One Vercel project, production branch `main`.                 |
| Scheduler        | GitHub Actions in this repository.                            |

## Secrets

| Name                     | Where                             | Purpose                                         |
| ------------------------ | --------------------------------- | ----------------------------------------------- |
| `CAMARA_API_TOKEN`       | Vercel, Production environment    | Council API key used by the collector.          |
| `VERCEL_DEPLOY_HOOK_URL` | GitHub Actions repository secret  | Optional. Lets the scheduler start a build directly. |

Both values are credentials. The deploy hook URL starts a production build for
anyone who has it. Neither value may appear in the repository, in an issue, in
a log excerpt or in chat. The `quality-gates` workflow scans tracked files for
council keys and private keys on every push.

## Workflows

| Workflow                           | Trigger                                   | Purpose                              |
| ---------------------------------- | ----------------------------------------- | ------------------------------------ |
| `.github/workflows/refresh-data.yml` | Every hour at minute 17; manual dispatch | Starts a production build when data is due. |
| `.github/workflows/data-watch.yml`   | 01:43, 09:43 and 17:43 UTC; manual dispatch | Checks published data, opens or closes an issue. |
| `.github/workflows/quality-gates.yml`| Push to `main` or `release/**`; pull requests to `main` | Lint, types, tests, build, end-to-end. |

All third-party actions are pinned to a commit SHA.

### Scheduled refresh

`refresh-data` has two jobs.

**`decide`** determines whether a refresh is due:

1. A manual dispatch is always due.
2. Otherwise it reads `execucao.coletadoEm` from the published manifest and
   the start time of the most recent `trigger` job among the last 12 runs.
3. The refresh is due when the published collection is at least 11 hours old
   **and** the last trigger started at least 3 hours ago. The second condition
   prevents a storm of builds while the council API is failing.
4. If the manifest cannot be read, only the time since the last trigger is
   used, and the run prints a warning.

**`trigger`** starts the build and waits for its result:

1. It records the current `coletadoEm`.
2. If `VERCEL_DEPLOY_HOOK_URL` is set, it sends a `POST` to the hook.
   Otherwise it writes the current UTC time to `.github/scheduled-refresh`,
   commits it to `main` as `chore(data): scheduled refresh <time>` and pushes,
   retrying up to three times with `git pull --rebase`. The push makes Vercel
   build `main`. `quality-gates` ignores pushes that only touch this file.
3. It polls the manifest every 3 minutes, 11 times. The job succeeds when
   `coletadoEm` changes and prints the new totals. After 33 minutes without a
   change it fails with an error annotation. In that case the build either
   failed or is still running, and Vercel keeps serving the previous
   deployment.

The job has a 40-minute timeout and the workflow never runs two refreshes at
once (`concurrency: refresh-data`).

### Freshness monitoring

`data-watch` checks the deployment three times a day:

1. It downloads the manifest, retrying once after 2 minutes.
2. It reports a problem when the collection is older than 26 hours (the
   `max_age_hours` input of a manual dispatch overrides this; `0` always
   reports a problem, which is useful to test the alerting path).
3. It reads `/api/health` and reports a problem unless `ok` is `true` and
   `collectedAt` equals the manifest's `coletadoEm`. A mismatch means pages
   and files come from different deployments.
4. Every entry of `execucao.avisos` is reported as a problem.

When there is any problem, it opens an issue titled
`Dados publicados desatualizados ou com aviso` with the label `stale-data`, or
comments on the open one. When all checks pass, it closes that issue. The
issue is the alert: watch the repository's issues to receive it.

## Checking a release

After every production deployment, whether from a code change or a refresh:

1. Read `/api/health`. Note `sha`, `version` and `collectedAt`. `sha` must be
   the commit you expect.
2. Read `/dados/manifesto.json`. `execucao.coletadoEm` must equal
   `collectedAt`, `execucao.modo` must be `incremental` or `completo`, never
   `amostra`.
3. Read `execucao.avisos`. A missing portrait affects one profile; a schema
   or identifier warning can affect counts. See
   [collector.md](collector.md#warnings) for the action for each warning.
4. Run the production audit (see [Audits](#audits)). It must end with
   `[audit] OK`.
5. Open one member profile, follow one count to its list and open one record
   on the council's website. The record must match.

## Refreshing on demand

1. Open **Actions → refresh-data → Run workflow** on `main`.
2. Watch the `trigger` job. It ends when the new manifest is live.
3. Check the release as above.

To force a full collection instead of an incremental one, set
`COLLECT_FULL=1` in the Vercel Production environment, redeploy, check the
result, then remove the variable. A full collection is otherwise automatic at
least every 30 days.

## When a refresh fails

A failed refresh never removes data from the site: the previous deployment
keeps serving. Work through these steps in order.

1. **Open the failed Vercel build log.** Find the line
   `[collect] FAILED: <message>`. The message names the call and the refusal
   kind (see [collector.md](collector.md#refusal-conditions)).
2. **Classify the failure.**

   | Kind           | Usual cause                                   | Action |
   | -------------- | --------------------------------------------- | ------ |
   | `empty`        | Token missing, expired or revoked.            | Check `CAMARA_API_TOKEN`; rotate it if needed. |
   | `blocked`      | Anti-bot challenge at the council's server.   | Wait for the next scheduled attempt. If it persists for a day, contact the council's IT department. |
   | `http`, `network` | Council server unavailable.                | Wait. The scheduler retries every 3 hours. |
   | `format`       | The API changed its response format.          | Compare a response with `src/lib/council/schema.ts` and update the schema in a pull request. |
   | `plausibility` | Totals fell, a page loop, or an empty type.   | Check the council's website. If the drop is real, see [Totals check](collector.md#totals-check). |

3. **Do not paste request URLs.** They contain the token. Quote the
   `[collect]` message instead.
4. **Confirm recovery.** After the cause is fixed, dispatch `refresh-data`
   and check the release. `data-watch` closes its issue on the next clean run.

## Rollback

If a published deployment is wrong (incorrect data, broken page):

1. In Vercel, open **Deployments**, select the last deployment that was
   checked and is known to be correct, and choose **Promote to Production**
   (or **Instant Rollback**).
2. Check `/api/health`, the manifest and one official link.
3. Revert the responsible commit in Git and push. Do this before the next
   scheduled refresh, which builds `main` and would publish the faulty change
   again.
4. While the cause is unresolved, the scheduler keeps starting builds from
   `main`. To pause it, disable the `refresh-data` workflow in **Actions**,
   and enable it again afterwards.

## Rotating the council API key

1. Request a new key from the council (see
   [reference/council-api.md](reference/council-api.md)).
2. In Vercel, edit `CAMARA_API_TOKEN` in the Production environment.
3. Redeploy production, or dispatch `refresh-data`.
4. Check the release. The manifest's `execucao.modo` must not be `amostra`
   and `coletadoEm` must be new.
5. Ask the council to revoke the old key.

## Bringing up a new instance

1. Fork the repository and change `SITE.url` and the maintainer fields in
   `src/lib/site.ts`.
2. Create a Vercel project from the fork, production branch `main`, and set
   `CAMARA_API_TOKEN` in the Production environment.
3. The first production build fails the [totals check](collector.md#totals-check),
   because `SITE.url` does not yet serve a manifest. Make a one-time commit
   that passes `lastPublished: undefined` to `collectDataset` in
   `scripts/collect.ts`, deploy, confirm the manifest is live and not
   `amostra`, and revert that commit immediately.
4. Optionally create a Vercel deploy hook for `main` and store it as the
   `VERCEL_DEPLOY_HOOK_URL` repository secret.
5. Enable GitHub Actions and run `refresh-data` and `data-watch` once by hand.

## Audits

Three scripts check published data independently of the site's own code
paths. None of them changes any file outside `.tmp-audit/`.

### `npm run audit:production`

Downloads `manifesto.json`, `proposicoes.json`, `normas.json`,
`vereadores.json` and `tipos.json` from `SITE.url/dados` into
`.tmp-audit/production-data/`. Downloads are cached: delete that directory to
audit a newer deployment. It then checks that:

- the manifest totals equal the lengths of the files;
- the home page figures (counts by group, the busiest month, the bill-to-law
  funnel for members and for the executive, co-authorship pairs) recomputed
  by an independent implementation equal those computed by the portal;
- for 30 pseudo-random filter windows (fixed seed, so runs are repeatable)
  an independent count, the portal's counting function and the portal's list
  function agree;
- for 30 sampled records the link is on the council's domain, number and
  year parse again to the same values, and the identifier equals the one in
  the link;
- the recorded sample parses;
- every (`tipo`, `id`) pair is unique.

It prints `[audit] OK: ...` and exits 0, or prints each mismatch, then
`[audit] FAILED with <n> mismatch(es)`, and exits 1. A full report is written
to `.tmp-audit/production-audit.json`.

### `npm run audit:heuristics [origin]`

Reviews the text rules. `origin` is a URL or a local directory holding the
public files; the default is `SITE.url/dados`. It prints a Markdown report,
in Portuguese, with:

- the number of records per topic and up to 15 requests with no topic;
- neighbourhood names with one or two mentions (candidate spellings to add to
  `src/lib/content/neighborhoods.ts`) and those with three or more;
- the recipients found;
- summaries that are not withheld but match personal-data patterns: CPF,
  e-mail address, telephone number, or a reference to a named patient,
  medical record or illness.

Every personal-data hit needs a human decision: whether the summary is
withheld (see [data-format.md](data-format.md#withheld-summaries)) is an
editorial choice of the Observatory, not of the script.

### `npm run reconcile:powerbi [file]`

Compares counts per member and per type in `file` (default
`public/dados/proposicoes.json`) with the figures of the earlier Power BI
report, which was maintained by hand, for 2025 and for 2026 up to 2026-08-24. It prints a Markdown
table. Differences are explained in
[reference/power-bi-reconciliation.md](reference/power-bi-reconciliation.md).
