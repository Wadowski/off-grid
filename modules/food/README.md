# @offgrid/food

Purpose: meal planning and recipes. The module keeps a server-wide library of ingredients and meals, and owned day plans for a user or a family.
Public API: only what `src/index.ts` exports (`foodModule`); never import from `src/` internals.
Owner: module team (food)

## Schema and role

- Schema `food`, created by the init SQL in `infra/init/sql/01-roles-and-schemas.sql` and owned by the migration role `offgrid_migrator`.
- Runtime access uses the shared role `offgrid_app`, which has usage on the schema, as for every module ([ADR 0017](../../docs/adr/0017-shared-database-roles-and-prisma-migrate.md)). The module reads and writes only its own schema.
- The data model is recorded in [ADR 0065](../../docs/adr/0065-food-data-model.md). `food.unit` (OG-333) is the first table: a server-wide, read-only list of the stored units (g, ml, piece). Display units and conversions live in `packages/units`.
- Reference data (OG-335) lives in the same schema: `nutrient`, `allergen`, `diet_type` and `ingredient_category`, each with a `*_translation` table holding one name per locale (`en`, `pl`). Migration `20261223000000_food_reference_data` seeds them. Any signed-in person can add an ingredient category; the creator is kept in `created_by` for tracking only.
- Routes (any signed-in user): `GET /food/units`, `GET /food/nutrients`, `GET /food/allergens`, `GET /food/diet-types`, `GET /food/ingredient-categories`, `POST /food/ingredient-categories`. The lists take the language from `Accept-Language` and fall back to English.
- Ingredients (OG-336, [ADR 0070](../../docs/adr/0070-food-ingredient-editing.md)): tables `ingredient`, `ingredient_nutrient`, `ingredient_allergen`, `ingredient_diet_type` and `ingredient_translation`, all scope `shared` with explicit write grants for `offgrid_app` (migration `20261225000000_food_ingredients`). `ingredient` has no DELETE grant: ingredients are archived, never deleted. A nutrient that was not sent has no row, and zero is stored only when the client sends 0. Ingredients have no unique name, and the unit cannot change after creation.
- Ingredient routes (any signed-in user reads; only the creator changes): `POST /food/ingredients`, `GET /food/ingredients` (search by `q`, `category`, `allergen`, `dietType`, `includeArchived`, paged by `limit` and `cursor`, sorted by name), `GET /food/ingredients/:id` (archived ones too), `PATCH /food/ingredients/:id` (needs the current `version`; a set that is sent replaces the stored set), `POST /food/ingredients/:id/archive` (idempotent). Names follow `Accept-Language` and fall back to the ingredient's own name. Another person gets 403 `FORBIDDEN`, a stale version 409 `VERSION_CONFLICT`, an archived ingredient on update 409 `CONFLICT`, and an unknown category, nutrient, allergen or diet type code 400 `VALIDATION_FAILED`.
- Meals (OG-338, [ADR 0072](../../docs/adr/0072-food-meal-versions-and-forks.md)): tables `meal`, `meal_version`, `meal_version_ingredient` and `meal_translation`, all scope `shared` (migration `20261226000000_food_meals`). A version never changes: `offgrid_app` has INSERT only on the three version tables, and `meal` has INSERT and UPDATE (current version, title key, archive time, row `version`) but no DELETE. `meal.current_version_id` is a deferred foreign key, so a meal and its first version are inserted in one transaction. `cover_file_id` is a plain uuid with no check against the files module.
- Meal steps and images (OG-340, [ADR 0075](../../docs/adr/0075-food-meal-steps-and-images.md)): tables `meal_version_step` and `meal_version_image`, both scope `shared` (migration `20261228000000_food_meal_steps_images`), `offgrid_app` has INSERT only. Both are content of the version, written with it and ordered by `sort_order` (the order of the array). A step has `instruction` (1 to 2000 characters), optional `durationMinutes` (0 to 10080), and an optional early-prep pair `prepLeadTimeMinutes` (whole minutes before the meal, 1 to 20160) and `prepLabel` (1 to 100 characters). The lead time and the label are both set or both absent; otherwise 400 `VALIDATION_FAILED` names the missing field. An image has a `fileId` (a plain uuid, no check against the files module) and an optional `caption` (1 to 200 characters). A version holds 0 to 100 steps and 0 to 20 images. `steps` and `images` are optional on `POST /food/meals` and `POST /food/meals/:id/versions` and default to `[]`; responses always return both lists, with `null` for absent optional fields. A fork copies them. The meal events do not carry them yet.
- Meal routes (any signed-in user reads and forks; only the creator publishes or archives): `POST /food/meals`, `GET /food/meals` (search the current title or a translated title with `q`, `includeArchived`, `limit`, `cursor`, sorted by title), `GET /food/meals/:id`, `GET /food/meals/:id/versions/:v`, `POST /food/meals/:id/versions` (needs `basedOnVersion`), `POST /food/meals/:id/versions/:v/fork`, `POST /food/meals/:id/archive` (idempotent). A version holds 1 to 200 ingredient lines, and only the content that was sent. Another person gets 403 `FORBIDDEN`, a stale `basedOnVersion` 409 `VERSION_CONFLICT` with `currentVersion`, an archived meal on publish 409 `CONFLICT`, an unknown meal or version 404 `NOT_FOUND`, and an unknown or archived ingredient 400 `VALIDATION_FAILED`. A fork copies a version into a new meal of the forker at version 1, with `forkedFrom` pointing at the source version; archived meals can be forked.
- Meal types (OG-339, [ADR 0074](../../docs/adr/0074-food-meal-types.md)): `meal_type` and `meal_type_translation` (server-wide, scope `shared`, seeded with pasta, soups, salads, vegetarian, desserts, baked_dishes and grilled_dishes; `offgrid_app` may insert types and translations, never change or delete them) and the join table `meal_meal_type` (`offgrid_app` may insert and delete links). Migration `20261227000000_food_meal_types`.
- Meal type routes: `GET /food/meal-types` (any signed-in user, a bare list sorted by code, named by `Accept-Language` with English fallback), `POST /food/meal-types` (any signed-in user, `{ name }`, 201, 400 for a name with no letter or digit, 409 for an existing code), `PUT /food/meals/:id/types` (`{ typeCodes }` replaces the whole set; only the creator, 403 otherwise; an unknown type 400, an unknown meal 404; archived meals allowed). Meal responses carry `typeCodes`. `GET /food/meals` takes one or more `type` values, repeated or comma separated, and matches meals with any of them. A set change bumps the meal row `version` and creates no meal version; an unchanged set changes nothing.
- Status: the reference data feature (`e2e/features/food/food-reference-data.feature`), the ingredients feature (`e2e/features/food/food-ingredients.feature`) and the meal types feature (`e2e/features/food/food-meal-types.feature`) stay `@wip` until the compose e2e run passes.

- Day plans (OG-342, [ADR 0076](../../docs/adr/0076-food-day-plans.md)): tables `meal_plan` and `meal_plan_item` (migration `20261229000000_food_meal_plans`), scope `family-or-user` with an owner-only policy on `user_id` until OG-346. One plan per owner per date. An item is pinned to a `meal_version_id`, and only an explicit `versionNumber` switches it. Routes (owner only; another person gets 404): `GET /food/meal-plans?from=&to=` (at most 62 days), `POST /food/meal-plans/:date/items`, `PATCH /food/meal-plans/:date/items/:itemId` (needs `version`), `POST /food/meal-plans/:date/items/:itemId/move` (needs `version`), `DELETE /food/meal-plans/:date/items/:itemId` and `PATCH /food/meal-plans/:date` for the plan notes. Food types are breakfast, lunch, dinner and snack, with default times 08:00, 13:00, 18:00 and 16:00 and durations 30, 45, 60 and 15 minutes. An archived meal cannot be added or switched to (409 `CONFLICT`).

## Published events

- `ingredient-created-v1` and `ingredient-updated-v1`: `ingredientId`, `name`, `categoryCode`, `unit`, `nutrients` (code and amount, only known values), `allergenCodes`, `dietTypeCodes`, `archivedAt` and `version`.
- `ingredient-archived-v1`: `ingredientId`, `archivedAt` and `version`.
- `meal-created-v1`: `mealId`, `forkedFrom` (meal id and version number, or null), the version snapshot (`versionNumber`, `title`, `description`, `servings`, `prepMinutes`, `cookMinutes`, `difficulty`, `coverFileId`, `ingredients` with `ingredientId`, `quantity` and `optional`) and the meal row `version`.
- `meal-version-published-v1`: the same snapshot without `forkedFrom`.
- `meal-archived-v1`: `mealId`, `archivedAt` and `version`.
- `meal-plan-item-scheduled-v1`, `meal-plan-item-updated-v1` and `meal-plan-item-removed-v1`: the full item state (`itemId`, `planId`, `date`, `foodType`, `startTime`, `durationMinutes`, `servings`, `status`, `notes`, `mealId`, `mealVersionId`, `versionNumber`, `title` and the item `version`). Written in the same transaction as the change.
- `meal-types-changed-v1`: `mealId`, `typeCodes` (sorted) and the meal row `version`. Written only when the set changed.
- The events are user-owned (no family), carry the row `version` as the source version, and are written to the outbox in the same transaction as the change. They carry no creator. Nothing consumes them yet; the nutrition and day plan issues will.

## Boundaries

- `food` never imports `calendar`, and `calendar` never imports `food`. Both rules are in `.dependency-cruiser.cjs` (`food-not-import-calendar` and `calendar-not-import-food`). Their failing fixtures are in `tools/boundary-fixtures/`, and `scripts/check-boundaries.test.mjs` checks that each rule fails on its fixture.
- Both modules talk through events and `packages/contracts`. The ingredient and meal events are listed under Published events.

## Layout

```
src/domain/          pure rules, no I/O
src/application/     use cases
src/infrastructure/  repositories for the food schema
src/http/            Fastify routes
src/events/          events published and handled
src/workers/         background jobs
src/index.ts         the only public entry point
```

Each layer folder holds a `.gitkeep` until it has code. The layout follows `modules/family` ([modules/README.md](../README.md)). The ingredient code sits in `ingredients/` subfolders of each layer, and the meal code in `meals/` subfolders. Code that both features use sits beside them: `application/run-as-actor.ts` and `domain/names/` (the name cursor and `normalizeName`). The `workers/` folder still holds its `.gitkeep`.
