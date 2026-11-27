# 0003. Scheduled collection at build time

## Context

The council's API is slow (the client waits at least one second between
requests), can be blocked by an anti-bot challenge, and requires a key that
must not reach the browser. Readers need data that is recent and, above all,
correct.

## Decision

- Data is collected during the production build, not at request time (see
  [../collector.md](../collector.md)).
- A scheduled workflow starts a build when the published collection is at
  least 11 hours old, and no more often than every 3 hours.
- A separate monitor alerts when the published collection is older than 26
  hours or carries warnings (see [../operations.md](../operations.md)).
- A build that cannot collect a complete, checked dataset fails.

## Consequences

- Pages and files always describe one collection, identified by
  `execucao.coletadoEm`.
- The site is never more current than the last successful build.
- An outage at the council delays updates but never empties the site.
