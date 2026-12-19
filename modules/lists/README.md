# @offgrid/lists

Purpose: personal and family lists of items. A list has a title and a type (general or shopping). Items, sharing, mentions and links come in later issues ([ADR 0066](../../docs/adr/0066-lists-module-data-model.md)).
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: module team (lists)

## What it does

- Create a personal or family list, get one, list with a filter on scope, type and archived, sort by updated or created, cursor pages and a total.
- Change the title or archived flag with `expectedVersion`. A stale version returns 409 `VERSION_CONFLICT` with the current version.
- Trash a list (`DELETE /lists/:id`) and restore it (`POST /lists/:id/restore`).
- Purge: a daily worker permanently deletes lists trashed longer than `OFFGRID_LISTS_TRASH_RETENTION_DAYS` (default 30, range 1 to 3650). Each purged list publishes `list-removed-v1`.
- Publish `list-created-v1`, `list-updated-v1` and `list-removed-v1` through the outbox. No event carries a list title.

## Layout

Under `src/`, the standard layout of [modules/README.md](../README.md) applies.

- `domain/`: pure functions for the owner of a new list and the list cursor.
- `application/`: the use cases, each taking the database as its first parameter. `application/errors/` holds `VersionConflictError`. `purge-expired-trashed-lists.ts` is the purge.
- `infrastructure/lists/`: the Prisma queries and the mapping from rows to records.
- `events/`: the publishers, the payload mappers and the family membership projection subscriber.
- `http/lists/`: one route per file, and the mappers to the contract schemas.
- `workers/trash-purge/`: the daily purge worker.

## Access

Row-level security decides who sees a list. A personal list is visible to its owner only. A family list is visible to the members of its family, through the `lists.family_membership` projection fed by family events. The purge runs in a transaction that sets `app.lists_trash_purge`, and the purge policies only allow it on trashed rows.

## Not built yet

- Items and their statuses (OG-269).
- Sharing, mentions and links (OG-270, OG-283, OG-285).
- The e2e scenarios in `e2e/features/lists/` stay `@wip` until the web app exists (OG-271 and its follow-ups).
