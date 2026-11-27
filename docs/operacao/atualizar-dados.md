# Data refresh and recovery

Production collection runs during a Vercel build. The municipal API token belongs in the production environment. Local development can use the committed sample. Never deploy the local sample build.

## Check a release

1. Read the production health endpoint and the data manifest. Record the revision, collection time, mode, member count and totals by document class.
2. Check that the manifest totals match the downloaded arrays. Open a member profile, follow a count to the filtered list and compare one record to its municipal source.
3. Inspect warnings in the manifest. Missing photos have a different operational impact from missing records. Record the affected source and time.
4. Compare the published timestamp with the freshness threshold in the monitor. Use the timestamp in the manifest even when deployment creation time is newer.

## Refresh

The hourly refresh workflow checks snapshot age. Once due it invokes the deployment hook or updates the scheduled marker. Use the existing workflow dispatch to request a refresh. Watch its run and the Vercel build. Record the new revision and collection time.

An incremental run revisits 45 days. A full run is due after 30 days. Set COLETA_COMPLETA only for an intentional full reconciliation. Changes outside the incremental window can take until the next full run to appear.

## Failure handling

Compare the municipal response status, schema, reported totals and collector mode. Review redacted logs without copying token-bearing request URLs. A blocked, empty or malformed upstream response needs investigation. Keep the last good snapshot available while the source recovers.

If a released deployment is incorrect, select the previously verified deployment in Vercel, restore the production alias and check health, the manifest and one official link. Revert the responsible change in Git before another scheduled refresh can publish it again. Confirm the next scheduled run advances the timestamp.
