# Hosting and persistence decision

The deployed stack uses Next.js, a generated dataset, GitHub Actions and Vercel. The collector publishes JSON and CSV with the site. A database service, object store and administrative login are unnecessary for the current read-only workflow.

The original evaluation considered hosted SQL, external scheduling and separate object storage. They would introduce credentials, backup obligations and additional failure modes. Revisit persistence if the application gains writes, collection volumes exceed build limits or deployment time prevents timely publication.

Provider quotas and eligibility can change. Check the current account terms, deployment duration, bandwidth and build consumption before committing to a new service or assuming continued free eligibility.
