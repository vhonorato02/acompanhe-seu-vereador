# 0005. Single hosting without a database

## Context

The portal is read-only. Every additional service (database, object store,
external scheduler, administrative login) adds credentials, backups and
failure modes for a small volunteer team.

## Decision

- One Vercel project serves the site and the open-data files. GitHub Actions
  provides scheduling and monitoring.
- The dataset is generated at build time and shipped with the deployment.
  There is no database, no object store and no administrative interface.
- The council API key exists only in the Vercel production environment.

## Consequences

- A failed build leaves the previous deployment serving. Rollback is
  promoting an earlier deployment (see
  [../operations.md](../operations.md#rollback)).
- Editorial content (aliases, withheld summaries, neighbourhood names) changes
  through reviewed commits in Git.
- The decision is revisited if the portal needs to accept writes, if a
  collection no longer fits within a build, or if the hosting plan's terms
  change. Check current plan limits before relying on them.
