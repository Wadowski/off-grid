# 0076. Food: personal day plans with fixed food types and meal versions pinned

- **Status:** Proposed

## Context

[ADR 0065](0065-food-data-model.md) puts day plans in the food module. A person plans meals for a date, each at a food type (breakfast, lunch, dinner, snack) and a time. A planned meal must keep the version it was planned with, because the meal keeps publishing new versions ([ADR 0072](0072-food-meal-versions-and-forks.md)). ADR 0065 names an `owner_access_group_id` column for plan ownership, but the repository has no access-group concept and every owned table uses nullable `user_id` and `family_id` with the `family-or-user` scope. Family plans, assignees and plan access come with OG-346.

## Decision

- We will store a day plan as `food.meal_plan` (one per owner per date) and its items as `food.meal_plan_item`. Both use the `family-or-user` scope with nullable `user_id` and `family_id`, a generated `owner_id`, and a unique `(owner_id, plan_date)`.
- We will replace the generic family-or-user policy with an owner-only policy keyed on `user_id`. No family branch exists until OG-346 adds one.
- We will pin an item to a `meal_version_id`. The item never changes its version on a newer publish. A version changes only when the client sends an explicit `versionNumber` for the same meal. The item response says whether a newer version exists.
- We will fix the food types to breakfast, lunch, dinner and snack, with a check constraint on the item. Default times are 08:00, 13:00, 18:00 and 16:00 and default durations are 30, 45, 60 and 15 minutes. The resolved values are stored on the item, so changing the defaults later never moves an existing item.
- We will store the start time as a wall-clock `time` with no time zone. The calendar consumer applies the owner's time zone.
- We will refuse a plan range longer than 62 days with 400 `VALIDATION_FAILED`.
- We will refuse to add an archived meal, or to switch an item to one of its versions, with 409 `CONFLICT`. Existing items keep working.
- We will publish `meal-plan-item-scheduled-v1`, `meal-plan-item-updated-v1` and `meal-plan-item-removed-v1` in the same transaction as the change. Each carries the full item state. The source version is the item row version. A date move is an update.
- We will keep the plan notes as a separate `PATCH /food/meal-plans/:date` with the plan row version. Notes are not in any event.

## Consequences

- Owner-only reads now mean that OG-346 must add a family policy and a `meal_plan_access` table in a new migration. It does not change the columns of this one.
- The events carry the item's notes and the meal title. Consumers receive the owner's own text, so a future consumer must treat it as personal data.
- The generated `owner_id` is not in the Prisma model, as for lists.
- Durations are product defaults, not configuration. Changing them later is a code change that affects only new items.
