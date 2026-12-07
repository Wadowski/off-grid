# @offgrid/relations

Purpose: links between items across modules. A link end is a calendar event or a file; a folder is a file end with `isFolder` set. Each list item carries its other end as `end` (`type`, `id`, `title`, and `isFolder` and `driveId` for a file), and `title` repeats that end's title. Notes will add their own type ([ADR 0031](../../docs/adr/0031-cross-entity-links.md), [ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)).

Public API: `relationsModule` from `src/index.ts`. HTTP routes under `/api/links`:

- `POST /api/links` creates a link (201), or returns the existing one when a link already joins the two ends in either direction (200). The list shows such a pair once. It answers 404 with one identical body when an end is missing, hidden, trashed, under a trashed folder or in another family's or person's drive. It answers 409 when a link joins the pair in either direction but the caller cannot see that link row, and 422 for a link of an end to itself, a file included.
- `GET /api/links?entityType=calendar-event&entityId=<id>` (or `entityType=file`) lists the visible links of an entity, with the other end's title and typed end, and `canRemove`, which is true when the link is owned by the acting family (or by the caller when acting without a family). `canRemove` is a hint for the UI; `DELETE /api/links/:id` stays decided by row-level security. A link whose file, or a folder above it, is trashed is not listed until it is restored. Listing a trashed or hidden file answers 404.
- `DELETE /api/links/:id` removes a link the caller's context owns (204, then 404).

Owned tables (schema `relations`):

- `cross_entity_link`: links by id and ends, owned by a family or a user (`family-or-user`).
- `linkable_entity`: projection of calendar events, with the title and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `linkable_entity_guest`: projection of guest invitations (`user`, the guest's id).
- `linkable_file`: projection of files and folders, with the name, parent, folder flag, drive id, trash marker and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `family_member`: projection of family membership (`family`).

Consumed events (subscribers run as `relations`, `onFailure: halt`):

- `calendar-event-created-v1`, `calendar-event-updated-v1`, `calendar-event-removed-v1`: maintain `linkable_entity`. A removal also deletes the event's guest rows and links.
- `calendar-event-guest-invited-v1`: records a guest row under the host's user context.
- `family-member-added-v1`, `family-member-removed-v1`: maintain `family_member`.
- `file-created-v1`, `file-updated-v1`: upsert `linkable_file` with the name, parent, folder flag, drive id and owner. A move to another drive overwrites the drive id. A trash sets `deletedAt` and a restore clears it through `file-updated-v1`. A redelivery of the stored version fills a missing drive id and changes nothing else.
- `file-removed-v1`: keeps the `linkable_file` row as a tombstone dated at the event's `occurredAt`, and deletes the owner's links of that file. A removal for a file with no row writes nothing.

File ends are visible only while the file row and every ancestor row have `deleted_at` unset. A file row whose drive id is still null (a row stored before migration `20261214000000_relations_linkable_file_drive_id`) is not returned as an end until a later event fills the drive id, so it is hidden like an unreadable file, while its link stays stored.

Backfill by replay: `replayFileDriveIds(db, pool)` (exported from `src/index.ts`) replays the retained `file-created-v1` and then `file-updated-v1` events through the same handler as live delivery, under each event's own owner context, so row-level security applies unchanged. Each replayed event fills a null drive id of its row and changes nothing else, because the handler already fills only on a duplicate version and writes nothing else for a row that has one. The server calls it once at start, after the event bus starts (`apps/main-server/src/lifecycle/start-server.ts`); after the drive ids are filled it changes nothing. It reads only the outbox, never the files schema. It can fill only rows whose version-matching event is still retained: a row whose stored version came from an event that retention has pruned keeps a null drive id and stays hidden, and its link stays stored. Migration `20261214000000_relations_linkable_file_drive_id` adds the column and does not backfill it. The walk loads the chain one depth level at a time (one query per level for all ends of a list), stops at 256 ancestors ([ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)), and treats a missing row, a repeated id or a chain deeper than the cap as hidden. Trash and restore write nothing to `cross_entity_link`. A hidden file end returns not-found, as a removed calendar event does.

A file end is visible to a member of the owning family and to the owning user only ([ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md) decision 3). A guest of an event sees a file end only under that rule, so a guest who is not a member of the owning family does not see the file, and its name is not revealed. A link is stored family-owned when the request names the family with `x-offgrid-family-id`.

Migration `20261212000000_relations_link_file_ends` widens the `source_type` and `target_type` checks of `cross_entity_link` to `calendar-event` and `file`.

Migration `20261213000000_relations_reverse_link_exists` adds `relations.reverse_link_exists(source_type, source_id, target_type, target_id)`, which returns a boolean only and is `SECURITY DEFINER` with a pinned `search_path`. It is granted to `offgrid_app` alone, and `POST /api/links` calls it through `$queryRaw`. Row-level policies hide a link row that the caller cannot see, so the reverse-direction lookup cannot find it, and a second link for the same two ends could be inserted. The function answers only whether a link runs from the target to the source, with no row data, so the route can answer 409 without revealing the link. The policy on `cross_entity_link` is not widened. Rollback is a follow-up migration that runs `DROP FUNCTION`.

Privacy: event titles are copied into `relations.linkable_entity`, and file and folder names into `relations.linkable_file`. They are never logged. A tombstone keeps its last name until a later retention decision. No outbound calls.

Imports: none from other modules. Other modules read links only through the HTTP API.

Owner: module team (relations)
