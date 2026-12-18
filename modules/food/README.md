# @offgrid/food

Purpose: meal planning and recipes. The module keeps a server-wide library of ingredients and meals, and owned day plans for a user or a family.
Public API: only what `src/index.ts` exports (`foodModule`); never import from `src/` internals.
Owner: module team (food)

## Schema and role

- Schema `food`, created by the init SQL in `infra/init/sql/01-roles-and-schemas.sql` and owned by the migration role `offgrid_migrator`.
- Runtime access uses the shared role `offgrid_app`, which has usage on the schema, as for every module ([ADR 0017](../../docs/adr/0017-shared-database-roles-and-prisma-migrate.md)). The module reads and writes only its own schema.
- The data model is recorded in [ADR 0065](../../docs/adr/0065-food-data-model.md). `food.unit` (OG-333) is the first table: a server-wide, read-only list of the stored units (g, ml, piece). Display units and conversions live in `packages/units`.
- Routes: `GET /food/units` (any signed-in user).

## Boundaries

- `food` never imports `calendar`, and `calendar` never imports `food`. Both rules are in `.dependency-cruiser.cjs` (`food-not-import-calendar` and `calendar-not-import-food`). Their failing fixtures are in `tools/boundary-fixtures/`, and `scripts/check-boundaries.test.mjs` checks that each rule fails on its fixture.
- Both modules talk through events and `packages/contracts`. No food event is defined yet; the events arrive with the issues that need them.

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

Each layer folder holds a `.gitkeep` until it has code. The layout follows `modules/family` ([modules/README.md](../README.md)). The `domain/`, `events/` and `workers/` folders still hold their `.gitkeep`.
