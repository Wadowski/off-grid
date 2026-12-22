# 0065. Food data model: a shared library and owned day plans

- **Status:** Proposed

## Context

The food module plans meals. It needs reference data (units, nutrients, allergens, diet types), a library of ingredients and meals that people can reuse, and day plans that a user or a family owns, in the same way as notes. [ADR 0021](0021-family-membership.md) and [ADR 0034](0034-files-access-model-trash-and-versions.md) already set the access model for owned rows: a row belongs to a user or a family, and family rows are protected by row-level security on `family_id`.

The owner decided that ingredients and meals are shared across the whole server. Any user can use them. Any user could edit or archive them at first; [ADR 0070](0070-food-ingredient-editing.md) limits editing and archiving of ingredients to the creator. The creator is recorded only to track who made each one. Planned meals, however, belong to the person or family whose plan they are in.

Meal versions also need a rule. People change recipes, and a plan item should keep the recipe as it was when it was added.

## Decision

We will:

- keep a server-wide library in the `food` schema: `unit`, `nutrient`, `allergen`, `diet_type`, `ingredient_category`, `ingredient`, `ingredient_nutrient`, `ingredient_allergen`, `ingredient_diet_type`, `meal`, `meal_version`, `meal_version_ingredient`, `meal_version_step`, `meal_version_image`, `meal_type` and `meal_meal_type`. These tables have no `owner_access_group_id`, no `family_id` and no family row-level security. They carry `created_by` for tracking only. Ingredients and meals are archived, not deleted, so planned meals keep working;
- store each quantity in one unified unit (`g`, `ml` or `piece`). Display units such as kilograms, cups or ounces and their conversion factors live only in one shared conversion module that the backend and the UI both use. Conversions are never stored;
- version meals. A `meal_version` is an immutable snapshot. Only the meal's owner publishes a new version. Any other user who wants changes branches the version into a separate meal they own, recorded with `forked_from_version_id`. Nutrition, allergens and diet types are computed from a version's ingredients and cached on it. Ingredients are not versioned, so correcting an ingredient's nutrition changes the computed values of every version that uses it;
- own day plans. `meal_plan` belongs to one user or one family through `owner_access_group_id`, covers one date, and is unique on `(owner_access_group_id, plan_date)`. `meal_plan_item` and `meal_plan_item_assignee` follow the plan's owner. A plan item records the `meal_version_id` it was added at. It never moves to a newer version on its own;
- use a fixed `food_type` enum (breakfast, lunch, dinner, snack) that is set only on a plan item, never on a meal. Meal types (for example pasta or soups) are a separate many-to-many list on the meal.

Every owned table carries the columns named in the handoff: `id`, `owner_access_group_id`, `family_id` (for row-level security), `created_by`, `created_at`, `updated_at` and `version`. Shared library tables carry the same columns, except `owner_access_group_id` and `family_id`.

## Consequences

- Any user can find and reuse any meal, and can see who created it. Nothing in the library is private, so the library must not hold personal data.
- Because ingredients are not versioned, a nutrition correction changes past computed values. That is accepted, because the planned meal keeps the version it was added at, and the computed values are recalculated when the cache is rebuilt.
- Forking is the only way to change someone else's meal, which keeps the original author's version intact.
- Family plans read through the same owner-group model as notes, so no new access mechanism is needed.
- Follow-up work: the tables and their migrations come in the issues that depend on OG-331. Cloud sharing of the library is out of scope.

- Amended by [ADR 0077](0077-food-day-plans.md): plans are owned by `user_id` or `family_id` with the `family-or-user` scope, not `owner_access_group_id`.
