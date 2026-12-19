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
- Status: the reference data feature (`e2e/features/food/food-reference-data.feature`) and the ingredients feature (`e2e/features/food/food-ingredients.feature`) stay `@wip` until the compose e2e run passes.

## Published events

- `ingredient-created-v1` and `ingredient-updated-v1`: `ingredientId`, `name`, `categoryCode`, `unit`, `nutrients` (code and amount, only known values), `allergenCodes`, `dietTypeCodes`, `archivedAt` and `version`.
- `ingredient-archived-v1`: `ingredientId`, `archivedAt` and `version`.
- The events are user-owned (no family), carry the ingredient `version` as the source version, and are written to the outbox in the same transaction as the change. They carry no creator. Nothing consumes them yet; the meals issue (OG-338) will.

## Boundaries

- `food` never imports `calendar`, and `calendar` never imports `food`. Both rules are in `.dependency-cruiser.cjs` (`food-not-import-calendar` and `calendar-not-import-food`). Their failing fixtures are in `tools/boundary-fixtures/`, and `scripts/check-boundaries.test.mjs` checks that each rule fails on its fixture.
- Both modules talk through events and `packages/contracts`. The ingredient events are listed under Published events.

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

Each layer folder holds a `.gitkeep` until it has code. The layout follows `modules/family` ([modules/README.md](../README.md)). The ingredient code sits in `ingredients/` subfolders of each layer. The `workers/` folder still holds its `.gitkeep`.
