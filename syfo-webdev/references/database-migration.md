# Database migration playbook

## Pre-deploy gate and SQL rules

`syfo app deploy` validates `database.migrations.command` in `syfo.yaml`, but **does not
automatically execute migrations during cloud deployment**.

- **Hard pre-deploy gate**: before **every** `syfo app deploy` on a database-enabled website (even
  when the current commit did not touch `migrations/`, to cover first deploys, earlier unapplied
  migrations, or rebound databases), you **must** run `syfo app dev -- npm run db:migrate` (or the
  manifest's configured `database.migrations.command` via `syfo app dev -- <command>`) against the
  App's allocated cloud database and confirm it succeeds (exit 0).
- **Idempotent SQL**: TiDB DDL statements are not transactional—if a multi-statement migration
  fails partway through, earlier statements remain applied. Write every migration so rerunning it is
  a safe no-op without relying on a tracking table to mask non-idempotent DDL (for example,
  `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`,
  `CREATE INDEX IF NOT EXISTS`, and `DROP ... IF EXISTS`).
- **Forward-only, expand-and-contract**: evolve schemas strictly forward and in backward-compatible
  steps—add new tables or nullable columns first so the currently live version keeps serving traffic
  safely after migration and before deployment cutover; contract or drop old columns/tables only in
  a subsequent release after live code no longer reads them.

## Inventory

Before editing schema or migrations, identify:

- Current database engine and driver.
- ORM or query builder.
- Migration history and production data assumptions.
- Provider-specific APIs and generated types.
- Destructive operations.
- JSON, datetime, enum, generated-column, index, and foreign-key usage.

## Migration order

1. Introduce a database repository boundary if provider APIs are spread through UI or route code.
2. Add TiDB/MySQL driver configuration behind server-only modules.
3. Translate schema and migrations.
4. Add migration repeatability tests.
5. Add repository contract tests.
6. Run against disposable local TiDB.
7. Run against disposable TiDB Cloud over TLS when available.
8. For a Syfo Hosted App, run migrations twice and contract/seed checks through
   `syfo app dev -- <command>` against the App's allocated canonical database
   binding. Reject missing or stub bindings and do not print connection values.
9. Remove obsolete runtime dependencies only after behavior matches.

## Safety

- Keep all migrations idempotent (`CREATE TABLE IF NOT EXISTS` / safe rerun) and forward-only,
  expand-and-contract so pre-deploy migration execution never breaks currently live traffic.
- Require approval for destructive migration steps.
- Backfill before adding strict constraints when existing data may violate them.
- Avoid implicit migration execution during ordinary application startup.
- Return non-zero on migration failure.
- Record migration version and outcome without logging credentials.
- Do not use another App's database or a disposable compatibility database as
  evidence that the allocated App database was migrated.

## Contract tests

Cover:

- Create, read, update, and delete for representative records.
- Unique and foreign-key expectations used by business logic.
- Transactions used by critical workflows.
- Datetime and timezone behavior.
- JSON scalar and structured values.
- Migration rerun or no-op behavior.
