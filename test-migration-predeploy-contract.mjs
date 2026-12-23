import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (relPath) => readFile(new URL(relPath, import.meta.url), 'utf8');

const [
  skill,
  deployment,
  dbMigration,
  localValidation,
  authReadme,
  legacyMaintenance,
  legacyDeployment,
  legacyDbMigration,
  legacyLocalValidation,
  legacyAuthReadme,
] = await Promise.all([
  read('./syfo-webdev/SKILL.md'),
  read('./syfo-webdev/references/deployment-lifecycle.md'),
  read('./syfo-webdev/references/database-migration.md'),
  read('./syfo-webdev/references/local-validation.md'),
  read('./syfo-webdev/assets/syfo-auth/README.md'),
  read('./syfo-webdev/references/legacy-app-maintenance.md'),
  read('./syfo-webdev/legacy/fullstack/references/deployment-lifecycle.md'),
  read('./syfo-webdev/legacy/fullstack/references/database-migration.md'),
  read('./syfo-webdev/legacy/fullstack/references/local-validation.md'),
  read('./syfo-webdev/legacy/fullstack/assets/syfo-auth/README.md'),
]);

test('unified Skill enforces pre-deploy migration gate before every deploy and SQL compatibility rules', () => {
  assert.match(skill, /does not automatically execute migrations during cloud deployment/);
  assert.match(skill, /hard pre-deploy gate before every deploy/i);
  assert.match(skill, /before every `syfo app deploy`[\s\S]*syfo app dev -- npm run db:migrate/);
  assert.match(skill, /idempotent/i);
  assert.match(skill, /CREATE TABLE IF NOT EXISTS/);
  assert.match(skill, /ALTER TABLE \.\.\. ADD COLUMN IF NOT EXISTS/);
  assert.match(skill, /forward-only, expand-and-contract/i);
  assert.match(skill, /For a database-enabled website, confirmation that `syfo app dev -- npm run db:migrate`/);
});

test('unified deployment, migration, and local-validation references align on pre-deploy migration gate', () => {
  for (const [label, content] of [
    ['deployment-lifecycle.md', deployment],
    ['database-migration.md', dbMigration],
    ['local-validation.md', localValidation],
  ]) {
    assert.match(content, /syfo app dev -- npm run db:migrate/, `${label} must require syfo app dev -- npm run db:migrate`);
    assert.match(content, /before \*\*every\*\* `syfo app deploy`/i, `${label} must require pre-deploy migration before every deploy`);
    assert.match(content, /idempotent/i, `${label} must require idempotent SQL`);
    assert.match(content, /CREATE TABLE IF NOT EXISTS/, `${label} must include CREATE TABLE IF NOT EXISTS`);
    assert.match(content, /ALTER TABLE \.\.\. ADD COLUMN IF NOT EXISTS/, `${label} must include TiDB ADD COLUMN IF NOT EXISTS`);
    assert.match(content, /CREATE INDEX IF NOT EXISTS/, `${label} must include TiDB CREATE INDEX IF NOT EXISTS`);
    assert.match(content, /DROP \.\.\. IF EXISTS/, `${label} must include DROP ... IF EXISTS`);
    assert.match(content, /forward-only, expand-and-contract/i, `${label} must require forward-only expand-and-contract SQL`);
  }
  assert.match(deployment, /## Pre-deploy database migration gate/);
  assert.match(dbMigration, /## Pre-deploy gate and SQL rules/);
  assert.match(dbMigration, /TiDB DDL statements are not transactional/);
  assert.doesNotMatch(dbMigration, /recorded migration tracking so reruns are no-ops/);
});

test('syfo-auth READMEs require explicit pre-deploy migration instead of a platform deploy migration phase', () => {
  for (const [label, content] of [
    ['assets/syfo-auth/README.md', authReadme],
    ['legacy/fullstack/assets/syfo-auth/README.md', legacyAuthReadme],
  ]) {
    assert.doesNotMatch(content, /during the deploy migration phase/i, `${label} must not claim an automatic deploy migration phase`);
    assert.match(content, /before `syfo app deploy` via `syfo app dev -- npm run db:migrate`/);
    assert.match(content, /idempotent, ordered, forward-only expand-and-contract/);
  }
});

test('legacy fullstack references enforce the same pre-deploy migration gate and SQL rules', () => {
  assert.match(legacyMaintenance, /does not automatically execute `database\.migrations\.command`/);
  assert.match(legacyMaintenance, /before every `syfo app deploy`[\s\S]*syfo app dev -- npm run db:migrate/);
  assert.match(legacyMaintenance, /idempotent and forward-only, expand-and-contract/);

  for (const [label, content] of [
    ['legacy/fullstack/references/deployment-lifecycle.md', legacyDeployment],
    ['legacy/fullstack/references/database-migration.md', legacyDbMigration],
    ['legacy/fullstack/references/local-validation.md', legacyLocalValidation],
  ]) {
    assert.match(content, /syfo app dev -- npm run db:migrate/, `${label} must require syfo app dev -- npm run db:migrate`);
    assert.match(content, /before (?:\*\*)?every(?:\*\*)? `syfo app deploy`/i, `${label} must require pre-deploy migration before every deploy`);
    assert.match(content, /idempotent/i, `${label} must require idempotent SQL`);
    assert.match(content, /CREATE TABLE IF NOT EXISTS/, `${label} must include CREATE TABLE IF NOT EXISTS`);
    assert.match(content, /ALTER TABLE \.\.\. ADD COLUMN IF NOT EXISTS/, `${label} must include TiDB ADD COLUMN IF NOT EXISTS`);
    assert.match(content, /CREATE INDEX IF NOT EXISTS/, `${label} must include TiDB CREATE INDEX IF NOT EXISTS`);
    assert.match(content, /DROP \.\.\. IF EXISTS/, `${label} must include DROP ... IF EXISTS`);
    assert.match(content, /forward-only, expand-and-contract/i, `${label} must require forward-only expand-and-contract SQL`);
  }
  assert.match(legacyDbMigration, /TiDB DDL statements are not transactional/);
  assert.doesNotMatch(legacyDbMigration, /recorded migration tracking so reruns are no-ops/);
});
