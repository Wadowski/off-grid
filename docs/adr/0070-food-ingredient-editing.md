# 0070. Food ingredients: only the creator edits or archives

- **Status:** Proposed

## Context

[ADR 0065](0065-food-data-model.md) says any user can edit or archive an ingredient. The ingredients API (OG-336) needs a concrete rule. An open edit rule lets one person change the nutrients of an ingredient that other people's meals use, and the change reaches every meal that uses it because ingredients are not versioned.

The owner decided that only the person who created an ingredient may change or archive it. Everyone who is signed in can still read and use every ingredient, archived ones included, so existing meals keep working.

## Decision

- We will let only the creator of an ingredient edit or archive it. Another signed-in person gets `403 FORBIDDEN`. The check lives in the use case, because the food tables are `shared` and have no row-level security.
- We will let every signed-in person read any ingredient, archived or not.
- We will version the ingredient row with a `version` integer. An update must send the current version, and a stale version gives `409 VERSION_CONFLICT`.
- We will fix the unit of an ingredient at creation. The update request has no `unit`.
- We will not require unique ingredient names.
- We will archive, never delete. Archiving is idempotent and there is no un-archive.
- We will publish `ingredient-created-v1`, `ingredient-updated-v1` and `ingredient-archived-v1` through the outbox in the same transaction as the change. The payloads carry the ingredient with its nutrients, allergens and diet types, so a future meal projection can recompute nutrition without reading the food tables. The events are user-owned, with no family.
- This amends the edit rule of ADR 0065. The rest of that record stands.

## Consequences

- Nobody but the creator can fix a wrong value. A person who needs a changed ingredient creates a new one. A later issue can add a rule for an admin or for transferring ownership.
- Ingredients are unversioned, so an update changes the computed nutrition of every meal that uses the ingredient. This is the accepted trade-off of ADR 0065. The updated event lets the meal module react.
- `created_by` is now used for an access check, not only for tracking. It stays a plain `uuid` with no foreign key, so the food schema does not reference the identity schema.
