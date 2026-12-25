# 0082. Food: family meal plans with assignees, per-member view access and family member projections

- **Status:** Proposed

## Context

[ADR 0077](0077-food-day-plans.md) stores personal day plans with the `family-or-user` scope and leaves family plans, assignees and plan access to OG-346. A family plans meals together, says who eats each meal and sometimes wants one member to only read the plan. The food module may read other modules only through events ([ADR 0002](0002-outbox-events-and-projections.md)). The family member data it needs comes from three owners: family (membership and role), identity (display name) and calendar (time zone). No avatar exists anywhere, and calendar publishes no time zone event.

## Decision

- We will store a family plan in the existing `food.meal_plan` and `food.meal_plan_item` tables with `family_id` as the owner. A person and their family can each have a plan on the same date.
- We will let every current member of a family edit its plan. A family admin can set one member to view only in `food.meal_plan_access`, keyed per family and member. No row means edit. A row survives leaving and rejoining, so a restriction is not silently lifted.
- We will store who eats a family item in `food.meal_plan_item_assignee`, by user id, with an optional servings override. No assignees means everyone. A list whose members have all left means nobody, never everyone, so rows are not deleted on leave. A personal item has exactly its owner.
- We will enforce both rules with row-level security, in addition to the application checks.
- We will keep four projections in the `food` schema: `family_membership`, `family_member_role`, `user_directory` and `user_time_zone`. Together they are the family member projection. The issue names one `food_ref.family_member` table; we keep four because the event streams version independently and every module keeps projections in its own schema.
- We will keep `avatar_file_id` in `food.user_directory` nullable and never written until an avatar source and event exist.
- We will let calendar own the time zone and publish `user-time-zone-updated-v1` with the row version. The event is full state, so a consumer applies any newer version, a gap included.
- We will publish `meal-plan-item-created-v3`, `meal-plan-item-updated-v3` and `meal-plan-item-removed-v2`, for personal and family items, each with the `assigneeUserIds` resolved at publish time. A family item event names the family and no user.

## Consequences

- On an upgraded install, existing members, admins included, are refused family plans until they are removed from the family and added again. A role change alone does not help. The last admin cannot be removed, so a family with one admin must first make another member an admin, who then removes and adds them again. A family of one person has no way to do this and stays refused family plans. The outbox has already pruned their delivered membership events (7 days by default), a migration may not read another module's schema, and we do not build a re-publish mechanism. Other modules accept the same limit.
- Projections are eventually consistent, so a member who has just joined may be refused for a few seconds.
- Time zones set before this change have no event, so food has none for those users until they set it again. A missing row means unknown.
- The calendar ignores family item events until OG-349, which also re-publishes items on a membership change.
- Member display names and time zones are copied into food. Only co-members can read them, and no event or log carries a name.
- The web app and the server ship together, because the plan response gains required fields.
