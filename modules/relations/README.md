# @offgrid/relations

Purpose: links between items across modules. A link end is a calendar event, a file, a note or a list; a folder is a file end with `isFolder` set, and a note folder is never an end (ADR 0055 section 4). Each list item carries its other end as `end` (`type`, `id`, `title`, and `isFolder` and `driveId` for a file), and `title` repeats that end's title. Lists are a link end type through [ADR 0070](../../docs/adr/0070-lists-as-linkable-entities.md), with the title and trash state of the list and no items. Notes are a link end type through [ADR 0055](../../docs/adr/0055-notes-as-linkable-entities.md), with the note folder rules of [ADR 0056](../../docs/adr/0056-note-folder-events-for-link-visibility.md) ([ADR 0031](../../docs/adr/0031-cross-entity-links.md), [ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)).

Public API: `relationsModule` from `src/index.ts`. HTTP routes under `/api/links`:

- `POST /api/links` creates a link (201), or returns the existing one when a link already joins the two ends in either direction (200). The list shows such a pair once. It answers 404 with one identical body when an end is missing, hidden, trashed, under a trashed folder or in another family's or person's drive. It answers 403 `FORBIDDEN` when a note or list end is only viewable by the caller (a view sharee). It answers 409 when a link joins the pair in either direction but the caller cannot see that link row, and 422 for a link of an end to itself, a file included. It answers 422 `LINK_PAIR_NOT_ALLOWED` for a pair of kinds that the kind registry does not allow (a note with a note and a list with a list today; [ADR 0060](../../docs/adr/0060-generic-linkable-entity-kinds.md)).
- `GET /api/links?entityType=calendar-event&entityId=<id>` (or `entityType=file`) lists the visible links of an entity, with the other end's title and typed end, and `canRemove`, which is true when the link is owned by the acting family (or by the caller when acting without a family). `canRemove` is a hint for the UI; `DELETE /api/links/:id` stays decided by row-level security. A link whose file, or a folder above it, is trashed is not listed until it is restored. Listing a trashed or hidden file answers 404.
- `DELETE /api/links/:id` removes a link the caller's context owns (204, then 404). A link with a note or list end can be removed by its owner, a family member acting for a family note or list, and an edit sharee; a view sharee gets 403 `FORBIDDEN`, and a caller who cannot see the note gets 404.

Owned tables (schema `relations`):

- `cross_entity_link`: links by id and ends, owned by a family or a user (`family-or-user`).
- `linkable_entity`: projection of calendar events, with the title and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `linkable_entity_guest`: projection of guest invitations (`user`, the guest's id).
- `linkable_file`: projection of files and folders, with the name, parent, folder flag, drive id, trash marker and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `family_member`: projection of family membership (`family`).
- `linkable_entity`: also holds notes (`entity_type = 'note'`) and lists (`entity_type = 'list'`, no container, `links_governed_by_end` true), with the title, the container id (the folder), a trash marker (`deleted_at`), `links_governed_by_end` (true for notes) and a removal tombstone. No content, tags, color, pinned or archived flag is stored.
- `linkable_entity_grant`: projection of grants, one row per entity and grantee, with the access type (`view` or `edit`) and a removal tombstone (`is_removed`). Notes use it for shares. Grantees read their own rows (`family-or-user`).
- `linkable_container`: projection of containers (note folders), with the parent id and a trash marker, and no name (`family-or-user`). A grantee reads the container rows of the sharer's tree (ADR 0056 section 4).
- `linkable_note`, `linkable_note_share`, `linkable_note_folder`: the released note projections. Their rows were copied into the generic tables by migration `20261219000000_relations_generic_linkable_kinds`. No code reads or writes them any more. They are dropped in a follow-up, one release later (ADR 0060).

Consumed events (subscribers run as `relations`, `onFailure: halt`):

- `calendar-event-created-v1`, `calendar-event-updated-v1`, `calendar-event-removed-v1`: maintain `linkable_entity`. A removal also deletes the event's guest rows and links.
- `calendar-event-guest-invited-v1`: records a guest row under the host's user context.
- `family-member-added-v1`, `family-member-removed-v1`: maintain `family_member`.
- `file-created-v1`, `file-updated-v1`: upsert `linkable_file` with the name, parent, folder flag, drive id and owner. A move to another drive overwrites the drive id. A trash sets `deletedAt` and a restore clears it through `file-updated-v1`. A redelivery of the stored version fills a missing drive id and changes nothing else.
- `file-removed-v1`: keeps the `linkable_file` row as a tombstone dated at the event's `occurredAt`, and deletes the owner's links of that file. A removal for a file with no row writes nothing.
- `note-created-v1`, `note-updated-v1`, `note-removed-v1`: maintain the note rows of `linkable_entity` with the same ordering rule as files (a new row accepts version 1; a duplicate or lower version is ignored; a gap halts). A removal sets `deleted_at`, deletes the note's grant rows, and deletes the owner's links to the note.
- `list-created-v1`, `list-updated-v1`, `list-removed-v1`: maintain the list rows of `linkable_entity` (subscriber `relations-lists`) with the same ordering rule as notes. The title comes from the event; trashing a list sets `deleted_at` and restoring clears it. A removal sets `deleted_at`, deletes the list's grant rows, and deletes the owner's links to the list.
- `note-share-added-v1`, `note-share-removed-v1`: maintain `linkable_entity_grant`. A removal keeps the row with `is_removed` set and the removal's version, so a late add from before it is ignored. A share added again after a removal takes the next version.
- `list-share-added-v1`, `list-share-removed-v1`: maintain `linkable_entity_grant` for lists (subscriber `relations-list-shares`) with the same version rules as the note share events. A person a list is shared with sees the links and backlinks of that list, and a view sharee cannot create or delete a link ([ADR 0070](../../docs/adr/0070-lists-as-linkable-entities.md)). The grant functions are shared with notes (`events/apply-linkable-grant-added.ts`, `events/apply-linkable-grant-removed.ts`).
- `note-folder-created-v1`, `note-folder-updated-v1`, `note-folder-removed-v1`: maintain `linkable_container` the same way, with no name.
  The subscriber names (`relations-notes`, `relations-note-shares`, `relations-note-folders`) are unchanged, so bus checkpoints are kept.

File ends are visible only while the file row and every ancestor row have `deleted_at` unset. A file row whose drive id is still null (a row stored before migration `20261214000000_relations_linkable_file_drive_id`) is not returned as an end until a later event fills the drive id, so it is hidden like an unreadable file, while its link stays stored.

Backfill by replay: `replayFileDriveIds(db, pool)` (exported from `src/index.ts`) replays the retained `file-created-v1` and then `file-updated-v1` events through the same handler as live delivery, under each event's own owner context, so row-level security applies unchanged. Each replayed event fills a null drive id of its row and changes nothing else, because the handler already fills only on a duplicate version and writes nothing else for a row that has one. The server calls it once at start, after the event bus starts (`apps/main-server/src/lifecycle/start-server.ts`); after the drive ids are filled it changes nothing. It reads only the outbox, never the files schema. It can fill only rows whose version-matching event is still retained: a row whose stored version came from an event that retention has pruned keeps a null drive id and stays hidden, and its link stays stored. Migration `20261214000000_relations_linkable_file_drive_id` adds the column and does not backfill it. The walk loads the chain one depth level at a time (one query per level for all ends of a list), stops at 256 ancestors ([ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)), and treats a missing row, a repeated id or a chain deeper than the cap as hidden. Trash and restore write nothing to `cross_entity_link`. A hidden file end returns not-found, as a removed calendar event does.

A file end is visible to a member of the owning family and to the owning user only ([ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md) decision 3). A guest of an event sees a file end only under that rule, so a guest who is not a member of the owning family does not see the file, and its name is not revealed. A link is stored family-owned when the request names the family with `x-offgrid-family-id`.

Migration `20261212000000_relations_link_file_ends` widens the `source_type` and `target_type` checks of `cross_entity_link` to `calendar-event` and `file`.

Migration `20261213000000_relations_reverse_link_exists` adds `relations.reverse_link_exists(source_type, source_id, target_type, target_id)`, which returns a boolean only and is `SECURITY DEFINER` with a pinned `search_path`. It is granted to `offgrid_app` alone, and `POST /api/links` calls it through `$queryRaw`. Row-level policies hide a link row that the caller cannot see, so the reverse-direction lookup cannot find it, and a second link for the same two ends could be inserted. The function answers only whether a link runs from the target to the source, with no row data, so the route can answer 409 without revealing the link. The policy on `cross_entity_link` is not widened. Rollback is a follow-up migration that runs `DROP FUNCTION`.

Every kind is a plug-in. The core (`application/cross-entity-links`, `http/cross-entity-links`, `infrastructure/cross-entity-links`, `domain`) names no kind; a test scans it (`kind-agnostic-core.test.ts`). A note end is visible to its owner (personal), to a member of the owning family acting for it, and to a grantee with a live share, whatever the access level (`infrastructure/link-kinds/note`). It is hidden while the note is trashed or removed, while its folder or any ancestor folder is trashed or has no row, and when the folder chain is deeper than the five-folder limit of [ADR 0053](../../docs/adr/0053-notes-module.md). A list end is visible to its owner, to a member of the owning family acting for it, and to a grantee with a live grant, and is hidden while the list is trashed or removed. A link is listed only when the caller sees both ends. Trash and restore of a note or folder write nothing to `cross_entity_link`.

Adding a linkable kind (ADR 0060). Three touch points, and no migration for a kind with a title, an owner, trash and optional grants or containers:

1. Contracts: one file `packages/contracts/src/linkable-kind-<kind>.ts` with `type`, `endSchema` and `linksWith`, and one line in `linkable-kinds.ts`.
2. Relations read side: one folder `src/infrastructure/link-kinds/<kind>/` with a kind adapter (`endGovernsLinks` and `resolveEnds`), and one line in `link-kind-adapters.ts`. The adapter returns only the ends the caller may see and that are live, with `access` `read` or `write` and any extra wire fields in `details`.
3. Relations write side: the kind's projection feed under `src/events/<kind>/`, writing `linkable_entity` (and `linkable_container` or `linkable_entity_grant` when it has a tree or sharing).

Use cases, routes, mappers and OpenAPI paths do not change. A new kind is checked by the adapter conformance suite (`link-kind-adapter.conformance.integration.test.ts`, which fails for a missing or malformed adapter and for a kind without a case), the fake-kind dispatcher test (`resolve-link-ends.test.ts`) and the route suites.

Known gaps, recorded for the reviewer and not fixed by this module:

- A link a sharee made to a file of their own is hidden from the note owner, because the owner cannot see the file end, and the owner cannot remove it. Only the sharee can delete it ([ADR 0055](../../docs/adr/0055-notes-as-linkable-entities.md) section 3b).
- When a share is removed, its link rows stay stored and reappear when the share is added again, because nothing deletes them on revoke. A removed share hides them at once.

The sharee of a note can read the folder ids, parent ids and trash state of the sharer's folder tree, but no folder name ([ADR 0056](../../docs/adr/0056-note-folder-events-for-link-visibility.md) section 4). Note and list titles are personal data: they are stored in `linkable_note`, returned only for ends the caller sees, and never logged. No outbound calls.

Imports: none from other modules. Other modules read links only through the HTTP API.

Owner: module team (relations)
