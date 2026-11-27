# 0003. Scheduled collection

The refresh workflow checks the published snapshot hourly and requests a new production deployment when the age reaches its configured threshold. The current threshold is 11 hours. The freshness monitor checks three times daily with a default threshold of 26 hours. A deployment hook or a scheduled marker commit initiates publication. Validate the new collection timestamp after a refresh. Consult the workflow files for exact schedules and retry behavior.
