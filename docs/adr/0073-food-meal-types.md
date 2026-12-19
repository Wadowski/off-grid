# 0073. Food meal types: a server-wide list, many per meal, changed by the creator

- **Status:** Proposed

## Context

Meals need classes such as pasta, soups and vegetarian, and a meal can belong to several of them. The meals API (OG-338, [ADR 0072](0072-food-meal-versions-and-forks.md)) has no such field, and the screens that choose and filter by type come later (OG-343). Ingredient categories already give a server-wide list that anyone can extend ([ADR 0065](0065-food-data-model.md), OG-335). The question is how meal types attach to a meal, who may change them, and whether a change is a new meal version.

## Decision

- We will store meal types as a server-wide reference list, `meal_type`, with one name per locale in `meal_type_translation`, the same shape as ingredient categories. Seeded types are pasta, soups, salads, vegetarian, desserts, baked_dishes and grilled_dishes. Any signed-in person can add a type; `created_by` records who added it, for tracking only. A type is never renamed, removed or translated by users; a user-created type has the same name in both locales.
- We will derive a type's code from its name with the same rule as ingredient categories, now shared as `toReferenceCode`. A name with no letter or digit gives `400 VALIDATION_FAILED`; a name whose code exists gives `409 CONFLICT`.
- We will link a meal and its types with a join table, `meal_meal_type`. A meal has many types and a type has many meals. The join rows hang on the meal, not on a version, so changing the types creates no `meal_version` row and leaves the recipe unchanged.
- We will replace the whole set of types of a meal in one request, `PUT /food/meals/:id/types`. Repeated codes are collapsed, at most 20 codes are accepted, and an empty set clears the types. An unknown code gives `400 VALIDATION_FAILED`.
- We will let only the creator of a meal change its types. Another person gets `403 FORBIDDEN`. The check lives in the use case, as for every food write ([ADR 0072](0072-food-meal-versions-and-forks.md)). An archived meal can still be classified.
- We will bump the meal row `version` and `updated_at` when the set actually changes, and publish `meal-types-changed-v1` through the outbox in the same transaction. A request that leaves the set as it is changes nothing and publishes nothing. The event payload carries the meal id, the sorted type codes and the row version. It carries no creator and no names.
- We will return `typeCodes`, sorted by code, on every meal response.
- We will filter `GET /food/meals` with one or more `type` values, repeated or separated by commas, at most 10. A meal matches when it has any of the given types. The filter combines with `q`, `includeArchived` and paging, and a meal appears once even when it has several of the types. A code that is not a valid code gives `400`; a valid code that is not in the list matches nothing.
- We will not accept types in the create-meal request. The client sets them with the PUT after creating the meal.
- We will not use a stale-write guard on the type set. Only the creator writes it, so the last write wins.

## Consequences

- A meal's classification can change without a new version, so a fork or a published version does not carry the types. A fork starts with no types, and the forker sets its own.
- Changing types always bumps the meal row version, so any later consumer of `meal-types-changed-v1` can order the changes.
- Filtering uses Prisma `some` on the join table, which avoids duplicate rows and keeps the cursor on `title_key, id`.
- The type list is server-wide and user-extended, so the list can grow with names no one translated. That follows ingredient categories.
- The link between a meal type and the planned-meal food type (breakfast, lunch, dinner) is out of scope and needs its own decision.
