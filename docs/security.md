# Security

This document records the portal's security controls, the evidence for each
one and the controls that do not apply, with the reason. It follows OWASP
ASVS 5.0, the OWASP Top 10 2025 and NIST SP 800-63B. Review it whenever a
change adds a route, a dependency, a secret, a form or stored state.

To report a vulnerability, follow the [security policy](../.github/SECURITY.md).

## Threat model

The portal is a read-only, statically rendered site. It has no accounts, no
login, no forms that change state, no database and no file uploads. Its
assets are:

- the council API key, used only at build time;
- the integrity of the published data and its link to the council's records;
- the availability of the site and of `/api/busca`;
- the privacy of residents who read and search the site.

The relevant threats are key disclosure, tampering with data or links,
cross-site scripting through council text, abuse of the search endpoint,
supply-chain compromise and silent data staleness.

## Controls

| Area | Status | Implementation | Evidence |
| ---- | ------ | -------------- | -------- |
| HTTPS | Enforced | Vercel serves HTTPS only and redirects HTTP. `Strict-Transport-Security: max-age=63072000; includeSubDomains`. Every resource is same-origin, so no request can leave over plain HTTP. | `next.config.ts`; `e2e/quality.spec.ts` |
| Security headers | Enforced | CSP without `unsafe-eval`, with `frame-ancestors 'none'` and `object-src 'none'`; `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`. See [architecture.md](architecture.md#security-headers). | `next.config.ts`; `e2e/quality.spec.ts` |
| Input validation | Enforced | `/api/busca` parses its query with a strict zod schema and answers `400` to unknown parameters or to a `q` longer than 120 characters. Page filters are read through allow-lists of types, members, slugs and numeric ranges; invalid values are dropped. `/buscar` forwards only known filter keys to a relative path. Council responses are validated with zod before use. | `src/app/api/busca/route.ts`, `src/lib/data/query.ts`, `src/lib/council/schema.ts`; `tests/search-route.test.ts`, `tests/query.test.ts`, `tests/schema.test.ts` |
| Output encoding | Enforced | React escapes all text. The only raw script blocks are a constant theme script and JSON-LD serialised with `<`, `>`, `&`, U+2028 and U+2029 escaped. Outbound record links are accepted only for the council's HTTPS hosts, without credentials or port. CSV cells starting with `=`, `+`, `-` or `@` are prefixed with `'` against formula injection. | `src/lib/seo/jsonld.ts`, `src/lib/council/origin.ts`, `src/lib/data/csv.ts`; `tests/jsonld.test.ts`, `tests/csv.test.ts` |
| Rate limiting | Enforced per instance | `/api/busca` allows 120 requests per minute per client address and answers `429` with `Retry-After` and the `RateLimit-*` headers. Counters are bounded to 10 000 addresses and live in function memory, so the limit applies per instance; the Vercel Firewall is the platform-wide layer. | `src/lib/http/rate-limit.ts`; `tests/rate-limit.test.ts`, `tests/search-route.test.ts` |
| CORS | Closed | No route sets `Access-Control-Allow-Origin`; browsers block cross-origin reads of `/api/*`. The open-data files are static and same-origin. | `git grep Access-Control` returns nothing |
| Secrets | Enforced | `CAMARA_API_TOKEN` exists only in the Vercel production environment. The collector never prints request URLs, which carry the key, and reports network failures by error name only. `.env*` files are ignored. `quality-gates` scans tracked files for council keys and private keys on every push. | `src/lib/council/client.ts`, `.gitignore`, `.github/workflows/quality-gates.yml`; [operations.md](operations.md#secrets) |
| Logging | Enforced | Runtime errors and rate-limit rejections are written as JSON lines with an event name and the Vercel request identifier, without query strings, addresses or personal data. | `src/instrumentation.ts`, `src/lib/log.ts`; [architecture.md](architecture.md#error-reporting) |
| Error handling | Enforced | Production error pages are generic and show only a digest; details stay in the server log under that digest. | `src/instrumentation.ts`, `src/app/not-found.tsx` |
| Least privilege | Enforced | Workflows default to `contents: read`; only the refresh `trigger` job may push, and only `data-watch` may open issues. Third-party actions are pinned to commit SHAs. The council key is read-only. | `.github/workflows/` |
| Dependencies | Enforced | Exact versions and a committed lockfile. `npm audit` reports no vulnerabilities. Dependabot opens weekly grouped updates for npm and GitHub Actions; each runs through `quality-gates`. | `package-lock.json`, `.github/dependabot.yml` |
| Monitoring | Enforced | `/api/health` reports version, commit, collection time and totals. `data-watch` checks freshness and consistency on a schedule and opens an issue on failure. | `src/app/api/health/route.ts`, `.github/workflows/data-watch.yml`; [operations.md](operations.md#freshness-monitoring) |
| Data integrity | Enforced | The collector refuses implausible totals, schema drift and sample data in production, and stages its output so a failed build never replaces the published snapshot. | [collector.md](collector.md) |
| Privacy | Enforced | No cookies, analytics, third-party requests or stored queries. Summaries that carry sensitive personal data are withheld. | [data-format.md](data-format.md#withheld-summaries); `/privacidade` |
| Rollback | Documented | Promotion of the last verified Vercel deployment, then a Git revert. | [operations.md](operations.md#rollback) |

## Controls that do not apply

These controls have no subject in this system. A change that introduces the
subject must introduce the control in the same change.

| Control | Reason | Required if introduced |
| ------- | ------ | ---------------------- |
| Password storage | No accounts. | argon2id (19 MiB, t=2, p=1) or scrypt (N=2^17, r=8, p=1); minimum 12 characters; breached-password check; constant-time comparison; one error message for unknown user and wrong password. |
| Multi-factor authentication | No accounts. | TOTP (RFC 6238) or WebAuthn for every administrative account, with hashed recovery codes. No SMS. |
| Sessions | No cookies or sessions. | 256-bit random token stored hashed; cookie `HttpOnly; Secure; SameSite=Lax; Path=/`; idle timeout of 12 hours and absolute timeout of 7 days for administrators; rotation at login; revocation at logout and password change. |
| CSRF | No state-changing route; every handler answers `GET` only. | `SameSite` cookies and an `Origin` check on every state-changing request. |
| SQL injection | No database. | Parameterised queries only; dynamic identifiers from a fixed allow-list. |
| Migrations | No database. Published file formats are versioned with `SITE.version` and documented in [data-format.md](data-format.md). | Versioned migrations in the repository, each with a tested down step; a backup before applying in production. |
| Encryption at rest | Nothing sensitive is stored; all published data is public record. | AES-256-GCM per field for sensitive data, with the key outside the data store. |
| File uploads | None. | Type check by content, size limit, server-generated names. |

## Accepted risks

| Risk | Reason | Revisit when |
| ---- | ------ | ------------ |
| CSP allows inline scripts. | Next.js inlines its hydration data and the theme script; a nonce would make every page dynamic. No user-supplied markup is rendered. | The site renders user-supplied HTML, or Next.js supports hashed inline scripts in static output. |
| The rate limit is per function instance. | No shared store is provisioned; the endpoint is read-only and bounded. | Abuse appears in the logs; then add a Vercel Firewall rate-limit rule for `/api/busca`. |
| The council API takes its key in the query string. | Imposed by the council. | The council accepts the key in a header. |
