# 0005. Production hosting

Vercel serves the canonical public domain. GitHub Actions checks the same deployment for data freshness. Store the municipal API token in the deployment environment. Failed builds leave the existing production deployment available. Restore a known good deployment and verify the revision and snapshot after rollback.
