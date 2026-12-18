# 0065. System-managed resources: an entity a module creates for an owner

- **Status:** Accepted

## Context

Some entities are created automatically for a user or a family because another module needs them. The Meal plan calendar is the first case. The drive will later get a disk for user images, and the media module a collection for document scans. Each case would otherwise need its own provisioning code, its own rules for what the owner may change, and its own UI.

## Decision

We will:

- declare each such entity as a `SystemResourceSpec` in `packages/contracts`: a stable key (for example `food.meal-plan-calendar`), the owning module, the entity type, the scope (`user` or `family`), a display name key, and a policy (`deletable`, `renamable`, `manualItemsAllowed`);
- keep a registry of specs in each module that owns system resources. The calendar module's registry is `SYSTEM_CALENDAR_REGISTRY`;
- provision a registered resource on `user-created-v1` or `family-created-v1`. Provisioning is idempotent on (system key, owner), enforced by a partial unique index, so a replayed event creates nothing new;
- store `system_key`, `managed_by_module` and `policy` on the owning module's container table. User-made rows keep both columns null;
- check the policy in the owning module's use cases before delete, rename and manual add. A refusal returns HTTP 409 with a stable error code, such as `CALENDAR_SYSTEM_RESOURCE_DELETE_FORBIDDEN`;
- let other modules refer to a system resource only by its key and owner. They never store its id; the owning module resolves it;
- show resources with a system key in a separate section in the client, with a badge naming the managing module.

A stored policy that fails to parse is treated as refusing every operation (fail closed).

Rejected alternatives:

- A calendar-only special case. The drive and media modules need the same mechanism, so it is built once.
- Storing the resource id in other modules' tables. That couples them to the owner's schema and breaks the rule that modules talk only through events and contracts ([ADR 0013](0013-projections-for-other-modules-only.md)).
- Checking the policy only in the client. The server must enforce it.

## Consequences

- Adding a new system resource is a registry entry, not new provisioning code.
- A spec that changes after release needs a new key or a new event version. The stored policy is not rewritten automatically.
- The backfill for existing owners, when a new spec ships, is a startup reconcile job. It is still to be built and is tracked on OG-332.
- Rollback: revert the change. The new columns are nullable and unused by user-made rows.
