# @offgrid/contracts

Purpose: shared zod schemas, event definitions and OpenAPI.
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: platform team

## Layout

- `src/uuid-schema.ts`, `src/family-id-schema.ts` and the other id and timestamp schemas: id schemas (`FamilyId`, `UserId`, `AccessGroupId`), timestamps and the error response shape (`code` plus `message`), in `src/error-response-schema.ts`.
- `src/define-event.ts`, `src/parse-event.ts` and `src/event-envelope-schema.ts`: `defineEvent`, the event envelope and `parseEvent`. Names are kebab-case and end in `-v<version>`, for example `family-created-v1`.
- `src/event-definitions.ts`: every event defined in this package. Add each new event here.
- `src/compare-released-events.ts`: compares the live event schemas with the released snapshot.
- `src/build-open-api-document.ts`: builds the OpenAPI document from the shared schemas.
- Files (`modules/files`): `src/drive-*`, `src/file-*`, `src/breadcrumb-schema.ts`, `src/upload-*` and `src/create-upload-request-schema.ts` are the drive, file, version and resumable upload shapes. `src/files-routes.ts` is the route table, `src/files-open-api-paths.ts` the OpenAPI operations. Events: `src/drive-created-v1.ts`, `src/file-created-v1.ts`, `src/file-updated-v1.ts` and `src/file-removed-v1.ts`, with payloads in `src/*-payload-schema.ts` (`file-created` and `file-updated` carry the name, `file-removed` and `drive-created` carry none, and no payload carries content, storage keys, paths or checksums).
- Notes (`modules/notes`): `src/note-*`, `src/notes-*`, `src/create-note-*`, `src/update-note-*`, `src/move-note-*`, `src/toggle-note-todo-request-schema.ts`, `src/shared-notes-group-list-schema.ts` and `src/note-share-*` are the note, list, folder, tag, share and share-target shapes. Field limits live in `src/constants.ts` (`NOTE_TITLE_MAX_LENGTH` 200, `NOTE_CONTENT_MAX_LENGTH` 200000, `NOTE_TAG_MAX_LENGTH` 50, `NOTE_EXCERPT_MAX_LENGTH` 200, `NOTE_COLORS`). `src/notes-routes.ts` is the route table and `src/notes-open-api-paths.ts` the OpenAPI operations. Events: `src/note-created-v1.ts`, `src/note-updated-v1.ts`, `src/note-removed-v1.ts`, `src/note-share-added-v1.ts` and `src/note-share-removed-v1.ts`, and the note folder events `src/note-folder-created-v1.ts`, `src/note-folder-updated-v1.ts` and `src/note-folder-removed-v1.ts` (ADR 0056), which carry no name; no payload carries content, tags or excerpts, and share payloads carry no title. no payload carries content, tags or excerpts, and share payloads carry no title. Share levels are `view` and `edit` only; `manage` is never grantable. The API shapes that ADR 0053 and ADR 0054 left open (routes, field names, the folder and share-target shapes) are not released yet and may change in a follow-up before the server uses them; only the event payloads are frozen.
- Food ingredients (`modules/food`): `src/food-ingredient-schemas.ts` holds the create, update, ingredient, list and search shapes, and `src/ingredient-created-v1.ts`, `src/ingredient-updated-v1.ts` and `src/ingredient-archived-v1.ts` are the events (ADR 0070). Created and updated carry the name, category, unit, nutrients, allergens, diet types, archive time and version; archived carries only the id, time and version. No payload carries the creator.
- Food meals (`modules/food`): `src/food-meal-schemas.ts` holds the create, publish-version, meal, version, list and search shapes, `src/food-meal-open-api-paths.ts` the paths, and `src/meal-created-v1.ts`, `src/meal-version-published-v1.ts` and `src/meal-archived-v1.ts` are the events (ADR 0072). Created and published carry the version snapshot (title, servings, times, difficulty, cover file id, and ingredient ids with quantity and the optional flag); created also carries the fork origin; archived carries only the id, time and version. No payload carries the creator, notes or translations.
- Food meal types (`modules/food`): `src/food-meal-type-schemas.ts` holds the type, list, create and set-types shapes, `src/food-meal-type-open-api-paths.ts` the paths, and `src/meal-types-changed-v1.ts` is the event (ADR 0074). The event carries the meal id, the sorted type codes and the row version; no creator and no names.
- `released-events.json`: snapshot of released event schemas. Committed; never hand-edit an existing entry.
- `openapi.json`: generated OpenAPI document. Committed; never hand-edit.

## Commands

Run from the repo root.

```bash
pnpm gen:openapi      # regenerate openapi.json
pnpm check:contracts  # fail on a changed or removed released event, or a stale openapi.json
```

`check:contracts` allows new events. To record an event that was added since the snapshot, run `pnpm --filter @offgrid/contracts check:contracts -- --update` (the `--update` flag is passed through to the script). It never rewrites an existing entry.

## Rules

- A released event is frozen. A change of shape is a new version (`-v2`), defined next to the old one.
- Payloads are zod schemas, and the envelope carries `sourceVersion` for projections.
- Only shared, cross-boundary shapes live here. Module-private types stay in their module.
