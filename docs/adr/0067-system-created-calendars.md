# 0067. System-created calendars: a flag on the calendar and one creation rule

- **Status:** Accepted
- **Follows:** [ADR 0009](0009-table-ownership-scopes.md) (ownership scopes), [ADR 0065](0065-food-data-model.md) (food data model, which needs the Meal plan calendar)

## Context

The food module needs a calendar named Meal plan for every user. The system creates it, not the user. The owner rejected a generic system-resource mechanism (a spec contract, a registry, a stored policy and a reconcile job) for this one case. He asked for a flag on the calendar that says the system created it and which module it belongs to, and for the calendar to be created when the user is created.

## Decision

- The calendar table has a nullable `managed_by_module`. A user-made calendar has null. A system-created calendar holds the name of the module that owns it, here `food`.
- A partial unique index on (user, `managed_by_module`) stops a replayed `user-created-v1` from creating a second calendar.
- The calendar module creates the Meal plan calendar on `user-created-v1`. The migration creates it once for existing users.
- The calendar use cases refuse rename and delete on a flagged calendar with HTTP 409 and code `SYSTEM_CALENDAR`. The database never deletes a flagged calendar. The owner can still recolor it.
- Other modules refer to the calendar only through the calendar module's events and API, never through its id in their own tables.
- Clients show flagged calendars in a separate Automatic section with a badge that names the module.

## Rejected alternatives

- **A generic system-resource contract, registry, stored policy and reconcile job.** One case does not justify them. If a second case with different rules appears, this decision is revisited in a new ADR.
- **A policy column read at runtime.** The rules are fixed in code, so a stored policy adds a failure mode (an unparsable policy) without a benefit.

## Consequences

- Adding another system calendar is a new flag value and a creation rule, not a new mechanism.
- Only one system calendar per module and user is supported. A module that needs two must add a key column in a new migration.
- The Meal plan calendar name is stored as English text. It is not translated.
- Rollback: revert the change. The column is nullable and unused by user-made calendars, so dropping it is safe.
