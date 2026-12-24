# Database migration playbook

## Pre-deploy migration and SQL rules

Follow [the deployment lifecycle](deployment-lifecycle.md) for automatic migrations and the
authorized manual path. Keep `database.migrations.command` aligned with the repository's actual
migration script and ensure it can run with the platform's database environment.

- **Idempotent SQL**. A multi-statement TiDB migration can leave earlier DDL applied when a later
  statement fails. Make retries safe even if the migration has yet to be recorded as complete.
  Use TiDB-compatible guards such as `CREATE TABLE IF NOT EXISTS`,
  `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, and `DROP ... IF EXISTS`
  where applicable. Make backfills repeatable too.
- **Forward-only, expand-and-contract**. Add new tables or nullable columns while the currently
  live version still serves traffic. Backfill and switch consumers before tightening constraints
  or removing old structures in a later release.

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
8. Verify the App's allocated database binding for release. If a live manual migration is
   needed, follow the deployment lifecycle and use the authorized command once for the intended
   revision. Run repeatability and seed checks on disposable databases. Keep connection values
   out of logs and reports.
9. Remove obsolete runtime dependencies only after behavior matches.

## Safety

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
