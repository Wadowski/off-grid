# @offgrid/relations

Purpose: links between items across modules. A link end is a calendar event or a file; a folder is a file end with `isFolder` set. The contracts accept file ends in create and list requests and type each list item's other end (`end`, with `title` kept as the other end's title). Server support for file ends follows in later issues. Notes will add their own type ([ADR 0031](../../docs/adr/0031-cross-entity-links.md), [ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)).

Public API: `relationsModule` from `src/index.ts`. HTTP routes under `/api/links`:

- `POST /api/links` creates a link, or returns the existing one (200).
- `GET /api/links?entityType=calendar-event&entityId=<id>` (or `entityType=file`) lists the visible links of an entity, with the other end's title and typed end.
- `DELETE /api/links/:id` removes a link the caller's context owns.

Owned tables (schema `relations`):

- `cross_entity_link`: links by id and ends, owned by a family or a user (`family-or-user`).
- `linkable_entity`: projection of calendar events, with the title and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `linkable_entity_guest`: projection of guest invitations (`user`, the guest's id).
- `linkable_file`: projection of files and folders, with the name, parent, folder flag, trash marker and a removal tombstone (`family-or-user`, read-only for the module's routes).
- `family_member`: projection of family membership (`family`).

Consumed events (subscribers run as `relations`, `onFailure: halt`):

- `calendar-event-created-v1`, `calendar-event-updated-v1`, `calendar-event-removed-v1`: maintain `linkable_entity`. A removal also deletes the event's guest rows and links.
- `calendar-event-guest-invited-v1`: records a guest row under the host's user context.
- `family-member-added-v1`, `family-member-removed-v1`: maintain `family_member`.
- `file-created-v1`, `file-updated-v1`: upsert `linkable_file` with the name, parent, folder flag and owner. A trash sets `deletedAt` and a restore clears it through `file-updated-v1`.
- `file-removed-v1`: keeps the `linkable_file` row as a tombstone dated at the event's `occurredAt`, and deletes the owner's links of that file. A removal for a file with no row writes nothing.

File ends are visible only while the file row and every ancestor row have `deleted_at` unset. The walk loads the chain one depth level at a time (one query per level for all ends of a list), stops at 256 ancestors ([ADR 0049](../../docs/adr/0049-files-as-linkable-entities.md)), and treats a missing row, a repeated id or a chain deeper than the cap as hidden. Trash and restore write nothing to `cross_entity_link`. A hidden file end returns not-found, as a removed calendar event does.

Privacy: event titles are copied into `relations.linkable_entity`, and file and folder names into `relations.linkable_file`. They are never logged. A tombstone keeps its last name until a later retention decision. No outbound calls.

Imports: none from other modules. Other modules read links only through the HTTP API.

Owner: module team (relations)
