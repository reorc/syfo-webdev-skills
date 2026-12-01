# Ownership and permissions

Use this reference when an operation depends on ownership, an unclaimed website cannot complete
requested setup, or `FORBIDDEN` needs a concrete next action. Read current CLI help and website
status; a generic denial does not prove that claiming will fix the operation.

| Operation | Developer Agent / ownership requirement | Next action |
| --- | --- | --- |
| Source clone/bind/push, local dev, validation | Current Developer access; a human website Owner is not a prerequisite | Use the managed binding/Git path; resolve missing Developer access with an authorized human |
| Save dev env (or prod env on unclaimed never-deployed draft) | Current Developer Agent; no matching website Owner required | Save only the requested scope; Core encrypts it; prod changes wait while that website has a confirmed, unfinished deploy |
| Save prod env on a claimed or live website | Current Developer Agent prepares `app:env` card; human website Owner confirms | Run `syfo action describe app:env` and `syfo action prepare` with `--target`; card shows variable names only, never values |
| Read prod env values | Human website Owner; Developer responses remain masked | Use authorized dev-scope injection for local work; do not request prod plaintext to verify a write |
| Enable a cloud database | Developer capability plus explicit human database consent | Follow the database enable branch; database consent does not authorize deployment |
| Prepare deployment | Developer capability; owner may still be null | Validate and push first, then prepare one card for the intended commit |
| Confirm first deployment | Eligible human confirmation; may claim the website | Wait for the card result; ownership is established at confirmation, before cloud publication succeeds |
| Change visitor access | Tightening: website Owner's Developer Agent; widening: human website Owner confirms `app:access` card | Follow the access-policy branch; use `syfo app access set` only to tighten, and prepare `app:access` for any widening |
| Manage developers/viewers or transfer ownership | Human Owner or organization Admin, subject to operation-specific restrictions | Hand off the requested change; an Agent does not grant itself a role |
| Rollback or delete an owned website | Owner/Admin preparation and human confirmation | Use the authorized management path; do not loosen permissions to complete development |
| Delete an unclaimed draft | Developer may prepare; an eligible human confirms | Use the deletion flow only when deletion was requested |
| Write data through the platform database-record mutation API | Human website Owner | Keep this separate from app-local migrations and authorized database development; claiming does not make an Agent a human Owner |

## Independent ownership claim

`owner=null` is a valid draft. Configuration, source work, and deployment preparation can proceed
with Developer access. An independent claim is useful when the human explicitly wants ownership
before deployment, or an explicitly requested owner-dependent setup must happen before safe first
publication. A first deploy confirmation is the other supported claim path.

Before preparing a claim, read `syfo app claim --help`, confirm the website identity, check for an
existing pending claim card, and reuse the full current reply target:

```bash
syfo app claim <app-id> --target "<reply-target>" --json
```

The command prepares an `app:claim` card; it does not assign ownership by itself. Wait for an
eligible human to confirm. After a terminal result, re-read status to verify the actual Owner and
resume only the operation that is authorized for that actor. Claiming for an unrelated human does
not make the current Agent that Owner's Agent. The server decides who may confirm; do not promise
that every channel member is eligible, and do not issue duplicate cards while one is pending.

An env save does not automatically prepare a claim card. No deployment operation means deployment
claiming has not been triggered; independent claim cards are separate action-card records.

## Deployment and configuration are separate

Saving prod variables does not update the currently published runtime. The publish worker reads
Core's current variables and sends them to the cloud configuration. Save the requested variables
before preparing deployment, and disclose changes made after preparation to the confirming human;
an immutable source commit alone does not pin all environment settings. Do not use a deployment
as a way to obtain ownership or as a test that a variable was saved.

Once a deployment is confirmed, Core freezes prod writes for that website until the deployment
reaches a terminal result, including build/provider waits and automatic retries that are active.
On `hosted_app_env_deploy_active` (409), preserve the requested change, wait for that deployment
to finish, then retry only the authorized save. Do not switch to dev as a substitute for the
requested prod change, bypass the guard, or prepare another deploy to unlock it. Dev writes and
other websites remain independent. On `hosted_app_env_guard_unavailable` (503), report the
missing server migration; do not assume the configuration was saved.

Release order is database guard migration, Core API rollout, then Skill distribution. Old Core
replicas are protected by the database too, but may return a generic error for this conflict.

If an older server rejects Developer env writes, report the exact command/error and missing
capability. The existing human Owner/Admin management path remains available; use an independent
claim only within the legitimate ownership cases above, not as a retry or permission bypass.
