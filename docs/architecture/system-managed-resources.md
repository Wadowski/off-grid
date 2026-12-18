# System-managed resources: developer guide

A system-managed resource is an entity a module creates automatically for a user or a family because another module needs it. The decision is in [ADR 0065](../adr/0065-system-managed-resources.md). This guide shows how to declare and provision one. The worked example is the Meal plan calendar, which OG-334 adds.

## 1. Declare the spec

Add a `SystemResourceSpec` to the registry of the owning module. The calendar module's registry is `modules/calendar/src/domain/system-resources/system-resource-registry.ts`.

```ts
{
  spec: {
    key: "food.meal-plan-calendar",
    owningModule: "food",
    entityType: "calendar",
    scope: "user",
    displayNameKey: "calendar.systemResource.mealPlan",
    policy: { deletable: false, renamable: false, manualItemsAllowed: false },
  },
  defaultName: "Meal plan",
}
```

- `key` is `<module>.<resource>`, lowercase, and stable. Never change it after release.
- `scope` is `user` or `family`. Only specs with the matching scope are provisioned for an owner.
- `policy` says what the owner may do. The Meal plan calendar lets the owner hide, recolor and move events, but not delete, rename or add events by hand.

## 2. Provisioning

`provisionSystemCalendars` inserts the missing calendars for a new owner. It runs on `user-created-v1` and `family-created-v1`. The insert uses `skipDuplicates` and the unique index on (system key, owner), so a replayed event creates nothing.

## 3. Enforcement

The calendar's delete and rename use cases read the stored policy and refuse the operation before they change anything. The route returns 409 with the stable code. A new operation needs a new `SystemResourceOperation` value and its error code in `system-resource-policy.ts`.

## 4. Client

Calendars with a `systemKey` appear in the Automatic section, with a badge that names `managedByModule`. The section is a presentation rule only. The server enforces the policy.

## Checklist for a new resource

- [ ] Spec added to the owning module's registry, with a unit test
- [ ] Display name key added to the i18n catalog
- [ ] Policy refusals covered by the calendar integration tests
- [ ] Backfill checked for existing owners (not yet built, see OG-332)
- [ ] ADR referenced in the change if the decision changed
