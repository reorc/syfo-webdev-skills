import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const skillPath = './syfo-webdev';

test('the skill explains when the approved deployment runs a migration', async () => {
  const skill = await read(`${skillPath}/SKILL.md`);
  assert.match(skill, /declare the migration command in `database\.migrations\.command`/);
  assert.match(skill, /automatic\s+migrations enabled,[\s\S]*?after human confirmation and a successful\s+build, before the new version goes live/);
  assert.match(skill, /Keep `database\.required: false` for `site\+none`; do not exercise migrations/);
  assert.match(skill, /evidence of any execution, and any\s+pending migration or authorization/);
});

test('the skill requires deployment commits to be on the repository default branch', async () => {
  const [skill, lifecycle] = await Promise.all([
    read(`${skillPath}/SKILL.md`),
    read(`${skillPath}/references/deployment-lifecycle.md`),
  ]);
  assert.match(skill, /Deploy only a commit reachable from the repository's configured default branch/);
  assert.match(skill, /rejects commits reachable only from[\s\S]*feature branches or tags/);
  assert.match(lifecycle, /exact commit is reachable from the repository's\s+configured default branch/);
  assert.match(lifecycle, /Historical commits on the default branch remain valid/);
  assert.match(lifecycle, /`--git-ref` option is not a deployment-source override/);
});

for (const directory of [skillPath, `${skillPath}/legacy/fullstack`]) {
  test(`${directory} keeps deploy and manual live migration authorization distinct`, async () => {
    const lifecycle = await read(`${directory}/references/deployment-lifecycle.md`);
    assert.match(lifecycle, /When automatic\s+migrations are enabled,[\s\S]*?after human confirmation and a successful build, before publishing/);
    assert.match(lifecycle, /A migration failure blocks publication/);
    assert.match(lifecycle, /Prepare the normal deploy card without an\s+extra manual run/);
    assert.match(lifecycle, /automatic migrations are unavailable or disabled and the release needs unapplied schema\s+changes, arrange an authorized manual run/);
    assert.match(lifecycle, /exact\s+deployment revision and run the manifest command through `syfo app dev -- <command>` against the\s+allocated database/);
    assert.match(lifecycle, /Preparing a deploy card and running local checks do not authorize a live\s+database write/);
    assert.match(lifecycle, /hosted_app_migration_failed[\s\S]*?hosted_app_migration_timeout[\s\S]*?partially applied DDL/);
  });

  test(`${directory} documents retry-safe migrations and disposable validation`, async () => {
    const [migration, validation, auth] = await Promise.all([
      read(`${directory}/references/database-migration.md`),
      read(`${directory}/references/local-validation.md`),
      read(`${directory}/assets/syfo-auth/README.md`),
    ]);
    assert.match(migration, /can leave earlier DDL applied when a later\s+statement fails/);
    assert.match(migration, /CREATE TABLE IF NOT EXISTS/);
    assert.match(migration, /ALTER TABLE \.\.\. ADD COLUMN IF NOT EXISTS/);
    assert.match(migration, /CREATE INDEX IF NOT EXISTS/);
    assert.match(migration, /DROP \.\.\. IF EXISTS/);
    assert.match(migration, /Forward-only, expand-and-contract/);
    assert.match(migration, /Backfill and switch consumers before tightening constraints/);
    assert.match(migration, /Run repeatability and seed checks on disposable databases/);
    assert.match(validation, /disposable database/);
    assert.match(validation, /deployment-lifecycle\.md/);
    assert.match(auth, /With automatic migrations enabled,\s+the approved deployment runs it before the new version goes live/);
  });
}
