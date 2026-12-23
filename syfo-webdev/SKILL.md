---
name: syfo-webdev
description: "Create and maintain Syfo-hosted websites, including web-unified sites and positively identified historical static/fullstack Apps through the bundled legacy reference. Supports access/identity/authorization planning, binding recovery, cloud database enablement, validation, packaging, and authorized deployment. Treat 'Syfo Hosted App' as legacy wording, never as database intent. For an unspecified new website target, ask local/source-only versus Syfo hosting once. New Syfo websites default to no database; when persistence is required, ask one provider-neutral cloud-database consent question. Keep TiDB, app/tidb, preset=app, and --confirm-tidb internal. When a machine-local binding is missing, use syfo app bind <app-id> or syfo app clone <app-id> --clone <dir>; never rerun syfo app init or copy .git/syfo-hosted-app.json from another machine or Agent. Never silently initialize, migrate, enable a database, deploy, or change access policy."
---

# Syfo WebDev Unified

Build, repair, validate, package, and prepare a deploy confirmation card for a Syfo-hosted website based on the `web-unified` template. A human confirms the card to authorize actual deployment.

Use **Syfo website**, **Syfo-hosted website**, or **Syfo Websites** in user-facing language. Call the optional persistence capability a **Syfo cloud database** or simply **cloud database**. `Hosted App`, `App`, `site`, `app`, `TiDB`, `site/none`, `app/tidb`, and `--confirm-tidb` are legacy, provider-specific, or internal contract terms. Do not teach, offer, or repeat those terms to the user unless the user explicitly names one, an existing identifier must be quoted, or a technical contract mismatch is being diagnosed. Even when the user says “TiDB,” describe the resulting user-facing capability as a cloud database while preserving the TiDB-compatible command internally.

## Activation boundary

Selection is based on delivery intent and recognized Syfo website contract evidence, not on the word “Syfo” alone.

Use this Skill when at least one positive signal exists:

1. The current application has a recognized Syfo website contract marker, including a valid `syfo.yaml`.
2. The user explicitly asks to create, host, validate, package, publish, or deploy the website through Syfo, explicitly requests a `syfo app` workflow, or uses the legacy phrase “Syfo Hosted App.”
3. The user explicitly names this Skill.
4. The daemon-injected runtime context identifies the agent as running in Syfo and the user asks to create a new website, web app, landing page, dashboard, or interactive browser experience without specifying a delivery target. In this case, use the Skill only as a routing gate until the target is resolved.

Do not activate merely because a repository, product, package, team, feature, organization, CLI, daemon, template, API, or infrastructure component is named Syfo or discusses internal hosted-app concepts. In an existing repository without a recognized website contract marker, requests such as “implement Syfo Web search” or “fix the Syfo website login” are ordinary product-development work unless the user separately selects Syfo hosting as the delivery target.

Consulting this Skill is not authorization to initialize, provision a cloud database, migrate, deploy, or change access policy.

## Delivery target and Skill relationship

For new website creation, resolve the target before implementation. For existing repositories, inspect contract markers before any Syfo CLI command:

- `local_html`: the user explicitly wants HTML/source only, a local preview, or another hosting provider. Exit the Syfo workflow and use the appropriate general web-development workflow. Do not initialize, validate, package, or deploy Syfo.
- `syfo_hosted_website`: all new websites hosted by Syfo use this Skill. Existing `template.id: web-unified` repositories follow the unified workflow; positively identified historical static/fullstack repositories follow the bundled legacy maintenance reference without reinterpretation.
- `unknown`: a new website request does not specify local/source-only delivery, another provider, or Syfo hosting; or existing repository markers are missing/conflicting. Ask the minimum focused question and do not begin implementation, initialize, migrate, enable a database, or deploy meanwhile.

For an unspecified new website target, ask once in the user's language: “Do you want local/source-only delivery, or should I create and host it as a Syfo website?” A direct answer resolves this gate; do not repeatedly ask after the target is clear.

For a positively identified historical static or fullstack App, read `references/legacy-app-maintenance.md` before editing, validation, or deployment; preserve its existing contract and never initialize or migrate it implicitly. “Please send me the HTML” means `local_html` unless the user separately requests Syfo hosting.

## Access, identity, and authorization

Before implementing a new Syfo-hosted website—or changing login, protected routes, users, roles, or
visitor access—read `references/access-identity-authorization.md` and record one security plan:

1. Classify the product as an internal tool, external product, or public information website.
2. Recommend one whole-website platform access level: `public`, `authenticated`, `org`,
   `selected_users`, or the `owner_only` shortcut. A recommendation alone does not authorize a policy change;
   follow the explicit visitor-access request and `references/deployment-lifecycle.md`.
3. Decide separately whether application code needs Syfo identity. Add Syfo OAuth only when the App
   must know which user is acting; a platform sign-in requirement does not itself give business code
   an App user or business permissions.
4. Define the App-owned authorization model for protected data and actions. Enforce it in server
   routes and mutations; client visibility is only a presentation mirror.

Infer decisions already determined by the request. Ask only the focused unresolved question instead
of presenting every combination. If the official Syfo OAuth starter is selected, its App-local user
store requires a cloud database; obtain the separate database consent before provisioning it. Do not
invent a machine API or API-key system when the request concerns human website access.

## Safety contract

- Read repository instructions before changing files.
- Treat `syfo.yaml` with `template.id: web-unified` as the deterministic unified marker.
- Preserve existing legacy static/fullstack repositories and use the matching branch of `references/legacy-app-maintenance.md`.
- Never reinterpret an existing App as unified because a feature request mentions login, APIs, or a database.
- Never enable a cloud database, migrate a template, deploy, or change access policy without separate explicit human consent for that action.
- Change access only when the human explicitly requests a visitor audience (including plain-language
  descriptions such as “anyone can visit” or “only I can visit”). Product classification, code work,
  deployment, and consulting this Skill never authorize a change by themselves. The backend permits
  direct tightening via `syfo app access set` only for the App Owner's Agent with developer access; a rejection is final.
  Widening visitor access requires an `app:access` confirmation card confirmed by the human App Owner.
- Treat platform access, Syfo OAuth identity, and App-owned authorization as separate controls. One
  never substitutes for the next.
- Never declare a `gitlab.syfo.ai` source URL as an artifact or user-facing deliverable. It is an internal Syfo website repository host; declare the deployed website/App result instead.
- Do not generate provider-specific `s.yaml` or persist cloud credentials.

## Repository classification

Classify before any Syfo mutation:

1. **Unified**: `syfo.yaml` contains `template.id: web-unified`. Continue here and preserve its current preset/database state.
2. **Legacy static**: no unified marker, static export/adapter markers, `run.command: node server.mjs`, or `database.required: false` in the legacy static contract. Preserve it and use the static branch of `references/legacy-app-maintenance.md`.
3. **Legacy fullstack**: no unified marker, standalone legacy markers, `run.command: node server.js`, and `database.required: true`. Preserve it and use the fullstack branch of `references/legacy-app-maintenance.md`.
4. **Ambiguous**: missing or conflicting markers. Stop and ask; do not guess, initialize, migrate, enable a database, or deploy.

Detection is read-only. A classification result is not migration consent.

## New website create contract

All new Syfo-hosted websites use the unified template. New Syfo websites default to no database. Presets are internal daemon compatibility values, not user-facing website types:

- A website without a cloud database uses `template=unified`, `preset=site`; the daemon sends the complete Core pair `site/none`.
- A website with a cloud database currently uses `template=unified`, `preset=app`; the daemon sends the complete Core pair `app/tidb`.

When the user selects Syfo hosting without explicitly requesting or approving a database, default to the website-without-database path. Do not ask the user to choose “Site” versus “App,” and do not interpret the words “app,” “web app,” or the legacy phrase “Syfo Hosted App” as cloud-database consent. Never treat the legacy phrase “Syfo Hosted App” as TiDB consent.

If the requested functionality requires persistence, that requirement may trigger one focused consent question but does not itself authorize a cloud database. Ask in the user's language using provider-neutral wording, for example: “这个网站需要持久化保存数据。是否为它启用 Syfo 云数据库？” or “This website needs persistent data. Should I enable a Syfo cloud database for it?” An explicit request for a database, cloud database, or TiDB—or a yes after this disclosure—is the single informed confirmation, so do not ask again. In internal compatibility terms, an explicit TiDB request or a yes after this disclosure is the single informed confirmation. Include the internal `--confirm-tidb` flag only after that confirmation; the flag records consent for the daemon and never requires a second confirmation prompt.

Use the corresponding preset-only CLI exactly; `--database` is not a user-facing init flag:

```bash
syfo app init <name> --template unified --preset site --from-template --clone <dir>
syfo app init <name> --template unified --preset app --confirm-tidb --from-template --clone <dir>
```

Never pass `--confirm-tidb` for `preset=site` or without informed explicit cloud-database consent. Never ask twice when the user already approved database provisioning. Do not expose `--database`, `preset=site`, `preset=app`, `site/none`, `app/tidb`, TiDB, or `--confirm-tidb` as product choices. Feature requirements may establish the need to ask about persistence, but they never establish consent. The daemon owns the deterministic preset-to-Core-pair mapping and must send both Core fields. Do not pass unified fields to legacy `template=static|fullstack` flows. If the installed CLI does not expose this internal preset-only contract, stop and report that Syfo website creation is unavailable; do not fall back to a legacy template.

After an ambiguous init timeout, run only the emitted `syfo app init --resume <commandId>` recovery command. Never rerun init, generate a new idempotency key, or manually clone over a partial destination.

## Existing website machine-local binding recovery

Website source and its Syfo binding are different things. The binding is clone-local state at
`.git/syfo-hosted-app.json`; it contains a short-lived Git credential, is created separately on each
machine, and must never be committed, copied, uploaded, or reconstructed as legacy `.syfo/app.json`.
A normal Git clone therefore does not carry the binding, and its absence does not mean GitLab source
history is broken.

- When the canonical App repository already exists on this machine, identify the authoritative App
  ID, verify that a local Git remote points to the App's canonical repository without embedded
  credentials, then run `syfo app bind <app-id>` from that worktree. This obtains a fresh
  machine-local credential and writes the local binding; it is recovery, not initialization.
- When this machine has no local clone, run `syfo app clone <app-id> --clone <dir>`. Do not manually
  clone and then rerun init, and do not copy another Agent's `.git/syfo-hosted-app.json`.
- Never use `syfo app init` to repair a missing binding for an existing App. If the App ID is unknown,
  the remote does not match the canonical repository, or the destination is ambiguous, stop and get
  authoritative App/repository identity rather than guessing or overwriting files.
- Git push credentials are managed: `syfo app bind` / `syfo app clone` obtain a short-lived
  App-scoped credential through the managed chain. Never create a `syfo secret request` for a
  GitLab or personal access token to push, clone, or repair a website.

After bind or clone, re-run repository classification and continue only when the source markers and
App identity agree.

## Website environment variables

Environment variables are persistent website configuration, separate from source edits and local
process environment. A website Developer Agent may directly save `dev` variables, and may directly
save `prod` variables only on an unclaimed, never-deployed draft (`owner=null`, `status=draft`, no
live version), including when its human owner differs from the website Owner. For any claimed or
live website, `syfo app env set --scope prod` is rejected with `FORBIDDEN`
(`hosted_app_prod_env_approval_required`); prepare an `app:env` confirmation card for the human App
Owner instead. Saving encrypts the value in Core; prod values are applied to the cloud runtime
during deployment, not immediately. Complete requested configuration before preparing the deploy
card and report later configuration changes before the human confirms deployment. From confirmation
until deployment finishes, Core rejects prod changes (including `app:env` confirmation) with
`hosted_app_env_deploy_active` (409); wait for the terminal deployment result before retrying. Dev
changes and other websites remain available. Always pass the scope explicitly:

```bash
syfo app env set <app-id> <key> <value> --scope dev
# Direct prod save works only on an unclaimed, never-deployed draft:
syfo app env set <app-id> <key> <value> --scope prod
# Claimed or live website prod env changes require App Owner confirmation (`app:env`):
syfo action describe app:env --target "<reply-target>"
syfo action prepare --target "<reply-target>" --action '{"type":"app:env","appId":"<app-id>","variables":[{"key":"...","value":"..."}]}'
```

The `app:env` confirmation card displays only variable names and `add`/`update` tags—never values;
encrypted values are staged separately and deleted once confirmed, declined, or expired. One
`syfo app env set` invocation writes one scope. Prod reads remain masked for Developer Agents,
including the write response; masking does not indicate a failed save. Use dev scope for authorized
local injection through `syfo app dev`. Keep secret values out of source, logs, chat messages, and
handoffs; platform reserved keys remain protected.

If a save returns `FORBIDDEN`, preserve the exact error and follow its guidance (`app:env` card for
claimed/live prod env) or check current Developer access and backend capability. Older servers may
still require the website Owner's developer Agent. Report that version/permission gap instead of
repeating the write, broadening credentials, or deploying first merely to unblock configuration.
Ownership alone does not grant Developer access.

For an owner-dependent operation or an unclaimed website blocked before publication, read
[`references/ownership-and-permissions.md`](references/ownership-and-permissions.md). It separates
configuration from ownership, explains independent claim cards, and preserves human deploy and
access-policy decisions.

## Existing unified website cloud database enable

For an existing repository classified as unified, read current state with `syfo app status --json`. Only the exact `preset=site,database=none` state can use the database-enable flow. If the App identity is omitted, the daemon resolves the machine-local binding; if identity or state is ambiguous, stop before mutation.

When the human explicitly asks to add a database, cloud database, or TiDB, or approves persistence after being offered a Syfo cloud database, that is the single informed confirmation. Do not ask again and do not reframe the user-facing confirmation around the current provider. Record the consent in the daemon command:

```bash
syfo app database enable [app-id] --confirm-tidb
```

Never run this command from a generic feature hint alone, never pass a second consent field, and never rerun `syfo app init`. The command only asks Core to atomically enable the active database binding and change desired state from `site/none` to `app/tidb`; it does not modify source, validate, deploy, change the live version, domain, or access policy.

After `state=enabled` or `state=already_enabled`:

1. Re-read `syfo app status --json` and require the exact internal unified `app/tidb` state with an active database binding.
2. Modify the same original repository for cloud-database usage, including `database.required: true`, migrations, runtime data access, and relevant tests. Use TiDB-specific implementation guidance only where the current allocated provider requires it. Do not clone a replacement project or rewrite it as a legacy template.
3. Run the database-enabled website validation workflow below, then commit and push the immutable source.
4. Follow the scope and lifecycle below: a completed hosted-website delivery may prepare a deploy card; actual deployment requires human card confirmation. Database consent is not deploy consent.

If the enable command returns a stable state conflict or other backend error, do not edit the repository as though the transition succeeded. Re-read status and either resume from the observed exact state or report the blocker.

## Legacy upgrade and database consent

An existing legacy App stays legacy by default. Before any upgrade proposal:

1. Report the detected legacy type and current database state.
2. Explain that a unified upgrade can change template/runtime behavior and requires a separate explicit human decision.
3. Keep database enablement separate from template migration and deployment consent.
4. Do not use `syfo app database enable` for a legacy App; the supported operation is only for existing unified `site/none`.
5. Never infer `none -> tidb` merely because requested features need persistence.

Requests such as “add login,” “add an API,” or “store data” authorize product work, not migration, database enablement, or actual deployment. Ask for missing migration or database consent; use the deploy card for deployment consent once the website is ready.

## Scope and lifecycle

Classify requested scope:

- `build_only`: the user limits work to source/local checks or review; do not prepare a deploy card.
- `deploy_ready`: the task delivers a new or updated Syfo-hosted website. Complete validation and push immutable source, then proactively prepare its deploy confirmation card without asking the user to say “deploy” first.
- `deploy_authorized`: the human already requested deploy/publish/go live. Prepare the card without asking again, then continue after human confirmation through terminal status, version verification, and cloud smoke.

For `deploy_ready` and `deploy_authorized`, follow `references/deployment-lifecycle.md`. An explicit “do not deploy yet,” “no approval cards,” or local/source-only constraint suppresses automatic card preparation; a request specifically to prepare a card still permits preparation. Otherwise, absence of a separate deploy request is not a reason to stop before the card. Actual deployment always requires human card confirmation. Preparation can run remote preflight and create persistent records and notifications; it is not a read-only action.

For UI work, select the smallest appropriate frontend/design/browser capability set available in the current environment. Preserve existing design when requested.

## Multi-agent source collaboration

When multiple Agents work on one hosted website, follow
[`references/multi-agent-collaboration.md`](references/multi-agent-collaboration.md). Select one
integration Agent, use Agent-namespaced branches for other contributors, and let the integration
Agent review and merge without requiring GitLab MR tooling.

## Website icon replacement gate

The official `web-unified` template ships a technically valid placeholder icon family so a fresh clone can build. Those files are template residue, not finished product identity. For every newly created Syfo-hosted website, replace the complete placeholder family before the first `syfo app validate`, deployment preparation, or handoff as deploy-ready. File existence or an otherwise clean doctor result does not make the placeholder acceptable.

For an existing unified website, preserve an intentional product-specific icon unless the user requests a redesign. Replace it when it is still the official placeholder, a generic letter tile, a framework/Syfo logo, copied third-party artwork, or otherwise clearly not the website's identity.

1. Use the website name, purpose, and visual language to choose a distinctive, simple metaphor with a strong silhouette and enough contrast at 16×16.
2. Create source-controlled SVG variants with a shared `viewBox="0 0 512 512"`: `public/favicon-16.svg`, `public/favicon-32.svg`, `public/app-icon-180.svg`, and canonical `public/syfo-app-icon.svg` at 512×512.
3. Render valid RGBA/RGB PNGs into the root `app/` or `src/app/` directory using Next's native convention: `icon1.png` = 16, `icon2.png` = 32, `icon3.png` = 180, and `icon4.png` = 512.
4. Remove competing `favicon.ico`, SVG file-convention icons, unnumbered `icon.*`, extra numbered icons, and `apple-icon.*` so Next emits one coherent metadata family.
5. Keep each SVG regular, self-contained, valid UTF-8, and at most 64 KiB. Require an unprefixed root `<svg xmlns="http://www.w3.org/2000/svg">`; forbid entities, DTD, scripts, event handlers, `foreignObject`, `<style>`/`style=`, SMIL mutation, external resources, secrets, user-uploaded markup, and unlicensed logos. `href`, `src`, and `xlink:href` may reference only a local `#fragment`.
6. Inspect the actual rendering at 16, 32, 180, and 512 pixels. Simplify small variants rather than merely scaling details that disappear.

The unified doctor treats missing, unsafe, incorrectly sized, conflicting, invalid-PNG, unwired, or official placeholder icons as errors. After icon creation, run the doctor again and record zero icon errors before `syfo app validate` or deployment preparation.

## Validation workflow

Select and record one validation mode before running checks:

- `fast`: the default for routine product, UI, icon, and ordinary API changes. It does not run a
  production build, assemble `.fc/artifact`, or start the production server. For Next.js 16+, it
  must generate framework route types before TypeScript checking; bare `tsc --noEmit` is
  insufficient.
- `production`: required for the first deployment; Next.js, Node, lockfile, build-script,
  `next.config.*`, middleware/proxy, route-wrapper, standalone assembly, native dependency, image
  pipeline, server-module initialization, or static-generation changes; any prior cloud build
  failure not fully explained by the fast gate; and explicit production acceptance requests.
- `diagnostic_exception`: allowed once after a cloud build failure when operation diagnostics and
  Build Service logs are unavailable, incomplete, or indicate bundling, artifact assembly, or
  static-generation behavior that the fast gate cannot reproduce. It runs the production checks
  for diagnosis without authorizing another deploy.

Then:

1. Run the unified doctor from the selected App root:

```bash
node <skill-path>/scripts/doctor.mjs --json
```

2. Verify one lock file, exact npm 10 pin for official templates, Node compatibility, `output: standalone`, `.fc/artifact`, `/healthz`, App icons, and secret-free `syfo.yaml`.
3. Keep `database.required: false` for `site+none`; do not exercise migrations or request database credentials.
4. For `app+tidb`, validate migrations only through the allocated App environment and never print connection values. Because `syfo app deploy` validates `database.migrations.command` in `syfo.yaml` but **does not automatically execute migrations during cloud deployment**, treat migration execution as a **hard pre-deploy gate before every deploy**: before every `syfo app deploy` on a database-enabled website, you **must** run `syfo app dev -- npm run db:migrate` (or the manifest's configured `database.migrations.command` via `syfo app dev -- <command>`) against the allocated cloud database and confirm it exits 0. Every migration SQL file must be **idempotent** (for example, `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `DROP ... IF EXISTS`) so reruns are safe no-ops, and **forward-only, expand-and-contract** (add new tables or nullable columns first without breaking currently live traffic; drop or tighten old structures only in a later release). See `references/database-migration.md`.
5. In `fast` mode, run the frozen install, lint, tests, and typecheck. For Next.js 16+, run
   `npm run typegen` immediately before `npm run typecheck`. Run relevant development-server,
   HTTP, and browser smoke when behavior changed. For a database-enabled website, run
   `syfo app dev -- npm run db:migrate` and confirm exit 0 before every `syfo app deploy`.
6. In `production` or `diagnostic_exception` mode, additionally run the production build,
   standalone artifact assembly, artifact budget, representative production-server smoke, and
   Linux AMD64 validation when architecture-sensitive.
7. Run `syfo app validate --json` only after the selected local gates pass. This validates the
   repository contract; it does not replace skipped production checks.
8. Before deployment preparation, push a clean immutable commit with the binding-aware command:

```bash
syfo app push --remote syfo --branch main --json
```

Do not substitute `syfo app git-auth -- push ...` during the normal workflow; it is a lower-level
escape hatch and does not provide the same binding-aware summary.

The official cross-repo canary is:

```bash
npm run test:unified-template-canary -- --template /path/to/web-unified
```

## Cloud smoke

Before deployment preparation, read policy with `syfo app status --json` and apply a separately
authorized visitor-access request following `references/deployment-lifecycle.md`. For a new private
site, claim and verify the narrower policy *before* publishing; never publish under a broader
default and restrict later. After deployment, re-read status and run public or Basic Auth smoke only
when compatible with the confirmed policy:

```bash
node <skill-path>/scripts/smoke-cloud-access.mjs --url https://APP_DOMAIN --mode public --path /
```

For Basic Auth, credentials must be explicitly supplied through environment variables. For authenticated/org/org_members application access, validate the real login/session path without weakening policy or exposing credentials.

## Required handoff

Do not append raw CLI JSON or an internal audit object by default.

Report:

- Detected contract: unified, legacy static, legacy fullstack, or ambiguous.
- Current user-facing capability state: cloud database not enabled or cloud database enabled. Include TiDB and exact internal preset/database values only when diagnosing a contract mismatch.
- Requested scope and whether migration, database enablement, deployment, and access changes were authorized separately.
- Security plan: product mode, recommended/current platform access, whether Syfo OAuth is used, and
  the server-side App authorization boundary. State any human access-policy action still pending.
- Selected validation mode and why it applied.
- Immutable source revision and checks actually run.
- For a database-enabled website, confirmation that `syfo app dev -- npm run db:migrate` (or the manifest's `database.migrations.command`) ran and exited 0 against the allocated cloud database before deployment preparation.
- Checks intentionally skipped, especially production bundle, standalone artifact, artifact
  budget, production-server smoke, full static generation, Linux target validation, and browser
  acceptance.
- Checks still delegated to the Syfo clean Builder or production acceptance.
- For `diagnostic_exception`, the cloud failure identity, available diagnostics/logs, why the
  exception was necessary, and confirmation that no second deploy was created merely to diagnose.
- Pending card and its intended revision, or the preflight/blocker preventing card creation. Do not describe preparation as deployed.
- Live URL/version only after terminal deployment and production acceptance.
- User-visible deliverables contain the deployed website/App result, never a `gitlab.syfo.ai`
  repository, branch, commit, MR, or issue URL declared through `syfo artifact`.

Never report an unexecuted check as passed. Distinguish local readiness from backend/cloud acceptance.
