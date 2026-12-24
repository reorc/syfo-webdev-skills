# Hosted App deployment lifecycle

Use this state machine for `deploy_ready` and `deploy_authorized` work. Ownership, deploy
preparation, human confirmation, build, and publication are separate states; do not infer one
from another.

| State | Evidence | Next action |
| --- | --- | --- |
| `initialized` | Local binding exists; `owner` may be `null` | Implement and validate the App |
| `validated` | Local checks and `syfo app validate --json` pass | Commit and push immutable source |
| `source_ready` | Clean pushed commit SHA exists on the repository's configured default branch | Run `syfo app deploy --target "<reply-target>" --json` unless preparation is explicitly excluded |
| `awaiting_confirmation` | Deploy/action-card identifiers and intended commit recorded | Wait for human confirmation and Hosted App notifications |
| `building` / `publishing` | A pushed deployment notification reports a non-terminal state | Wait for the pushed terminal result; do not poll or register a watch |
| `failed` | Structured failure stage/code is available | Follow the failure branch below |
| `active` | Intended commit is the live version | Re-read access policy, then run production acceptance |

## Default-branch source gate

The deployment API accepts a commit only when the exact commit is reachable from the repository's
configured default branch. A commit that exists only on a feature branch or tag is rejected, even when
it is otherwise cloneable. Develop on agent-namespaced branches as needed, then merge to the default
branch before preparing deployment. Historical commits on the default branch remain valid for the
existing rollback flow. The CLI's legacy `--git-ref` option is not a deployment-source override.

## Pre-deploy database migrations

For a TiDB-backed App, declare `database.required: true` and set
`database.migrations.command` in `syfo.yaml`, for example `npm run db:migrate`. When automatic
migrations are enabled, the platform runs that command from the deployment commit against the
App's allocated database after human confirmation and a successful build, before publishing the
new version. A migration failure blocks publication. Prepare the normal deploy card without an
extra manual run. Database-free Apps skip migrations.

When automatic migrations are unavailable or disabled and the release needs unapplied schema
changes, arrange an authorized manual run before preparing the deploy card. Ensure the person
authorizing it understands that `syfo app dev` can connect to the live App database. Use the exact
deployment revision and run the manifest command through `syfo app dev -- <command>` against the
allocated database, or have the authorized owner run it. Confirm exit 0 before proceeding. If
the mode is unclear and the release depends on new schema, verify it with the owner or platform
operator before preparing the deploy card. Preparing a deploy card and running local checks do not authorize a live
database write.

Follow [the database migration playbook](database-migration.md) for idempotent, forward-only
expand-and-contract SQL that stays compatible with the currently live version.

## Preparing and replacing deploy cards

For a ready Syfo-hosted website delivery, prepare the card without a separate conversational deploy
request. Respect explicit local/source-only, no-deploy, or no-card constraints unless the user
specifically requests card preparation. Only a human may confirm actual deployment.

Preparation may run a remote `dry_run` preflight, consuming build resources before a card exists.
It checks source/manifest, worker and billing eligibility, and, once admitted, creates a candidate
version, an `awaiting_confirm` operation, and a card with an approval notification. It does not
publish a live version. Prepare at a completed, validated delivery checkpoint, not after each edit.
If the CLI reports `hosted_app_preflight_in_progress`, preserve the returned preflight identity and
report that no card exists yet; use only a supported completion/recovery path. Do not busy-retry or
claim a card was sent. After verified preflight success, resume preparation for the same commit.
If the installed CLI cannot expose that progress, report the capability gap instead of inventing
commands or creating more work to obtain status.

- Reuse an existing pending card for the same App and commit. Each fresh CLI invocation creates a
  new command ID; repeated invocations are not deduplicated by commit and can create more cards.
- An unconfirmed card does not lock source development. After further requested edits, validate
  and push the new immutable commit before preparing a new card. Record each card/operation and
  its bound commit; use `--message` to identify the revision and change summary for human review.
- Creating a new card does not invalidate older pending cards. Until the new card is confirmed,
  an older card can still deploy its original commit; later Git pushes do not update that target.
  Tell the human which card is current and that earlier cards must not be confirmed. Never claim
  the old card has been canceled merely because a new one exists.
- Confirming a newer deploy rejects older pending deploy operations for the same App. An active
  confirmed/queued/running deploy blocks another confirmation with `hosted_app_deploy_already_active`;
  recover that operation's state instead of issuing more cards.
- After rejection or expiry, do not automatically reissue a card. Wait for a new delivery request
  or meaningful source revision, and preserve any explicit instruction to stop deployment.

## Git credentials are managed

- Push credentials come only from the managed hosted-app chain: `syfo app push` and `syfo app
  git-auth` obtain a short-lived App-scoped credential automatically. Never create a `syfo secret
  request` for a GitLab or personal access token to push, clone, or repair a website.
- A missing machine-local binding is a bind/clone recovery, not a credential problem: stop at
  `syfo app bind <app-id>` / `syfo app clone <app-id> --clone <dir>` and report. An App the Agent
  cannot access ends as the server's `NOT_FOUND` or permission error, never as a request for
  personal credentials.

## Internal source URLs are not deliverables

`gitlab.syfo.ai` is the internal repository host for Syfo websites. Never declare any URL whose
parsed hostname is exactly `gitlab.syfo.ai` through `syfo artifact declare`, and never present its
repository, branch, commit, MR, or issue URL as a user-facing handoff. Keep source identity in the
managed App/binding/deployment flow and declare only the deployed website/App result when a
deliverable card is required. Do not evade this boundary with URL shorteners, alternate casing,
embedded credentials, ports, redirects, or manually written link cards.

## Access policy ownership

- App initialization assigns the platform default access policy; do not infer a change from initialization or deployment.
- Read the current policy from `syfo app status --json` before preparing deployment and again at
  production acceptance. For a newly created App whose default is broader than the explicitly
  requested audience, never deploy first and restrict later: even a brief public window is a leak.
- If the human explicitly requested an audience in their own words, and the current policy differs,
  the App Owner's Agent may run `syfo app access set <app-id> <level> --json` after the App has been
  claimed **only when tightening visitor access** (strictly narrowing the audience). Any widening or
  incomparable change (such as `owner_only` → `org`, `org` → `public`, `org` → `selected_users`, or
  adding recipients) is rejected with `FORBIDDEN` (`hosted_app_access_widening_requires_approval`)
  and must be requested through an `app:access` confirmation card (`syfo action describe app:access`
  and `syfo action prepare --target "<reply-target>" --action '{"type":"app:access",...}'`) for
  human App Owner confirmation. Use `public` for anyone, `authenticated` for all signed-in Syfo
  users, `org` for all
  organization members, and `owner_only` for only the App Owner (`org_members` with a server-derived
  one-person allowlist). For specific Syfo users inside or outside the organization, use
  `selected_users` with repeated `--selected-user-email <email>` for the *complete*, non-empty
  replacement list. [Resolve named visitors before asking](#resolve-named-visitors-before-asking).
  The CLI must confirm `selectedUsersApplied: true` from the backend, and `syfo app status --json`
  must report the persisted level before claiming success. The legacy `org_members` policy is
  readable but cannot be newly written through this Agent command. Do not silently broaden access
  or enable Basic Auth. Runtime capability may reject a level (legacy static sites, for example,
  only support `public`); stop rather than substituting a broader level.
- If the audience is merely inferred from product classification, ask the human before changing it.
  If the server denies the mutation, do not retry with another Agent or widen the audience: explain
  that the App Owner must claim/grant developer access or change the policy in the management UI.
  Re-read `syfo app status --json` after a successful write; report the actual persisted level.
- If the App is unclaimed and the requested audience is narrower than its default, prepare a
  `syfo app claim` card and wait for the human to confirm ownership, then apply and verify access
  before preparing the deploy card. If ownership cannot be established or the runtime rejects the
  private level, stop; do not deploy under the broader default. For an already-live App, explain
  whether a requested widening would expose its current content before proceeding.
- Run only the acceptance checks possible with credentials explicitly supplied by the human. Do not
  request, retrieve, rotate, print, or persist Basic Auth credentials.

### Resolve named visitors before asking

1. Reuse the latest confirmed visitor audience, including a prior question card answer. Do not ask
   the human to restate it. A request about who can edit in the app does not set who can open it.
2. In the website's owning organization, use `syfo server info --json` to find each named member
   by exact handle or an unambiguous name. Resolve “me” to the human who made the request, not the
   Agent. Use `syfo profile show --target @handle --json` to confirm each is an active human member
   and read their email. Do not ask for email addresses for resolved members or echo those addresses
   in chat. Reuse an explicitly supplied address for a named external Syfo account; never infer it.
3. Clarify only the unresolved identity if no unique match or usable profile email is available, or
   direct the human to the website detail page to add that visitor. Never guess or silently omit a
   recipient. Never write a partial replacement list or prepare deployment under broader access.
   Resolving identities does not grant permission to change access or replace claim/deploy approvals.

## Ownership and deploy authority

For configuration, membership, data writes, or another owner-dependent operation, first use the
operation-specific table in [ownership and permissions](ownership-and-permissions.md). Saving env
does not require a claim or a preliminary deployment.

- `owner=null` after `syfo app init` is a valid unclaimed draft, not an initialization failure.
- Do not run `syfo app claim` as a routine prerequisite. A first deploy confirmation may claim the
  App for the confirming human.
- Use `syfo app claim` only when the user explicitly wants ownership established before deployment,
  when an explicitly requested narrower access policy requires a claimed Owner before safe first
  publication, or when the CLI returns a specific ownership-required result. The human still
  confirms the claim card; preparing it never makes the Agent an Owner.
- The Agent prepares the deploy confirmation card; a human owner/admin commits the paid mutation.
- `--target` is required when preparing the confirmation card. Use the complete current task/message
  reply target supplied by the runtime; do not omit it, shorten it, or invent a channel identifier.
  If no valid reply target is available, stop before deploy preparation and ask for one.
- If deploy preparation returns `FORBIDDEN`, report the exact server error. Do not retry `claim`
  blindly or describe source/build work as failed. If the server says the actor cannot prepare a
  deploy, hand off the intended commit and ask the owner to initiate from the UI/authorized CLI.

## Failure branches

- `authorization`: no deployment was admitted. Resolve actor/owner capability; do not inspect build
  logs or blame application code.
- `pre_build`: an operation/version exists but no `buildId` was assigned. Inspect Core admission,
  billing, confirmation, worker readiness, repository preflight, and database preflight.
- `build`: `buildId` exists and the build failed. Use Build Service logs and deterministic failure
  codes.
- `publish`: the build succeeded. For `hosted_app_migration_failed` or
  `hosted_app_migration_timeout`, inspect the recorded operation and its redacted migration
  diagnostic. Check for partially applied DDL before arranging a retry. For FC, health, runtime,
  or domain failures, inspect publication diagnostics and preserve the build identity.

For `build` failures, inspect the exact recorded operation before changing source or running a local
production build:

```bash
syfo app operation <operation-id> --app-id <app-id> --json
```

- If the diagnostic or Build Service logs identify a problem covered by `fast`, fix it and rerun the
  fast gate.
- If logs are unavailable, incomplete, or show bundling, standalone assembly, artifact, or static
  generation behavior, one `diagnostic_exception` production run is allowed.
- Never create another deploy operation merely to obtain logs or reproduce a failure.
- If operation lookup returns `NOT_FOUND`, perform one bounded recovery sequence using
  `syfo app status <app-id> --json` and, only when needed, `syfo app versions <app-id> --json`.
  Correlate app ID, intended commit, version, and operation identity. Do not assume the latest
  operation is the intended one.

Record the deploy response's `operationId`, `actionCardId`, intended commit, App ID, and version when
present. Reuse that identity through confirmation, pushed results, terminal verification, and reporting;
do not create a second deploy operation merely to recover status.

Hosted App confirmation and deployment results are pushed to the deploy `target`. During the normal
deployment path, do not register `syfo watch` or repeatedly call `syfo app status --json` or
`syfo app versions --json`; end the active wait and resume when the pushed notification wakes the
Agent. Use status and versions only to verify a terminal result or recover an interrupted, missing,
incomplete, or contradictory notification. Correlate fallback results with the recorded operation,
version, and commit instead of assuming the latest deploy is the intended one. Do not query product
databases as a routine workaround. If the fallback cannot identify the same operation or structured
failure fields are unavailable, state that CLI observability is insufficient, preserve the raw
command output, and escalate rather than guessing.
