# 0055. Notes as linkable entities

- **Status:** Accepted
- **Amended by:** [ADR 0060](0060-generic-linkable-entity-kinds.md)

## Context

[ADR 0031](0031-cross-entity-links.md) lets calendar events link to other things through one generic table, `relations.cross_entity_link`. A link stores a pair of ends, each a type and an id. It reads each end's title from a read-only projection at list time, and it hides a link while one end is removed. [ADR 0049](0049-files-as-linkable-entities.md) applied that pattern to files and folders and is the template for this ADR. (The issue text called the files decision "ADR 0044". The files decision is ADR 0049. ADR 0044 is the web ADR for a cross-owner move.)

The architecture handoff for the initial implementation asks for links from notes to calendar events and files, so that a note shows its linked items. The Stitch design of the notes list and detail screens has a "N backlinks" chip that counts the links a note has. The handoff and the design both assume that a note can be a link end. This ADR decides how.

Notes are owned by one user or one family ([ADR 0053](0053-notes-module.md)). A note can be trashed, restored, moved between owners and shared with one other user ([ADR 0054](0054-note-sharing.md)). A note can also be in a folder, and a folder can be trashed with its children hidden through the ancestor chain ([ADR 0053](0053-notes-module.md) sections 3 and 4). A link to a note has to follow all of those rules. The rule for folders is the hard part, and [ADR 0056](0056-note-folder-events-for-link-visibility.md) decides it.

Notes publish events with no content, tags or folder name ([ADR 0053](0053-notes-module.md) section 6). This ADR relies on the target payloads of those events. [OG-227](https://linear.app/offgridos/issue/OG-227) fixes them in `packages/contracts`, so a later payload change needs its own ADR.

This ADR decides the link rules for notes. It does not decide the notes events, the share events, or the folder events. Those are in [ADR 0053](0053-notes-module.md), [ADR 0054](0054-note-sharing.md) and [ADR 0056](0056-note-folder-events-for-link-visibility.md).

Out of scope: any code, contract, migration or UI; the feature scenarios ([OG-226](https://linear.app/offgridos/issue/OG-226)); the projection and link API ([OG-239](https://linear.app/offgridos/issue/OG-239)); the web links UI ([OG-252](https://linear.app/offgridos/issue/OG-252)); the "Set a time" UI ([OG-254](https://linear.app/offgridos/issue/OG-254)); and mentions ([OG-234](https://linear.app/offgridos/issue/OG-234)).

## Decision

### 1. A note is a link target through a narrow projection

Relations keeps a projection of notes, `relations.linkable_note`, one row per note id. It is fed only by the three note events of the notes module:

- `note-created-v1` and `note-updated-v1`, which carry `noteId`, the owner, `folderId`, `title`, `version`, and for updates `pinned`, `archived` and `deletedAt`;
- `note-removed-v1`, which carries `noteId`, the owner and `version`, and no `deletedAt`.

The projection holds exactly these fields:

| Field                                | Source in the payload                      | Why it is needed                                                                                                                    |
| ------------------------------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `note_id`                            | `noteId`                                   | The id a link end refers to.                                                                                                        |
| `owner_user_id` or `owner_family_id` | `ownerUserId` or `ownerFamilyId`           | Exactly one is set. The visibility rule in Decision 3 needs the owner.                                                              |
| `title`                              | `title`                                    | The title of a link end. A link stores no title. An empty title is shown as "Untitled" by the client.                               |
| `folder_id`                          | `folderId`, or null                        | The ancestor walk in Decision 2 starts here, through the folder rows of [ADR 0056](0056-note-folder-events-for-link-visibility.md). |
| `deleted_at`                         | `deletedAt`, or `occurredAt` for a removal | The trash rule in Decision 2 hides a link while this is set.                                                                        |
| `source_version`                     | `version`                                  | The ordering rule of [ADR 0031](0031-cross-entity-links.md): a change with a lower version is ignored.                              |

The projection does not copy the content, color, tags, `pinned`, `archived` or mentions. A link needs none of them, and the note's content is personal text that no consumer needs ([ADR 0053](0053-notes-module.md) section 6). `pinned` and `archived` are carried in the event but are not stored, because they never change whether a link is shown (Decision 2).

A title is returned only for an end the caller can see and that is not hidden. It is never logged ([ADR 0011](0011-restricted-event-access-and-retention.md), [ADR 0034](0034-files-access-model-trash-and-versions.md) section 9).

Ordering follows [ADR 0049](0049-files-as-linkable-entities.md) section 1. A row that does not exist yet accepts version 1 and halts on a higher version, as a gap. An existing row ignores a duplicate or a lower version, and it halts on a gap. The subscribers use `onFailure: "halt"`, as in [ADR 0031](0031-cross-entity-links.md).

A `note-removed-v1` event does not delete the row. It keeps a tombstone, sets `deleted_at` from the envelope's `occurredAt`, and sets `source_version` to the removal version. A late create or update with a lower version is then ignored. A removal for a note id with no row writes nothing. It is a normal return, so the halt rule does not stall the subscriber.

A second projection holds the shares, `relations.linkable_note_share`, one row per `(note_id, shared_with_user_id)`. It is fed by `note-share-added-v1` and `note-share-removed-v1` ([ADR 0054](0054-note-sharing.md) section 6). It holds `note_id`, `shared_with_user_id`, the owner columns, `access_type`, `source_version` and `is_removed`. A removed share is kept as a tombstone with `is_removed` set, because the share's `sourceVersion` survives deletion ([ADR 0054](0054-note-sharing.md) section 6). That lets a late add from before the removal be ignored. `note-removed-v1` deletes this note's share rows in the same transaction, because cascade deletes publish no share events ([ADR 0054](0054-note-sharing.md) section 6). A share added after the note's tombstone is harmless, because the note tombstone hides it.

This replaces the "guest-style projection" that [ADR 0054](0054-note-sharing.md) section 6 names as a promise for relations. It is a separate table because a share has a second key, the sharee, and the note projection has one key.

The projections are written only by the relations subscribers ([ADR 0013](0013-projections-for-other-modules-only.md)). Their tables are migrated by the work of [OG-239](https://linear.app/offgridos/issue/OG-239), which uses the `new-migration` skill. No new event and no contract change is made by this ADR.

We chose this because a note needs three fields that calendar does not have, `folder_id`, `deleted_at` and a sharee key. Widening `relations.linkable_entity` with nullable note-only columns would give every calendar row unused columns. Rejected alternatives: a copy of the whole note row, which would copy the content and the tags that a link does not need; a separate projection per link type, which is what the generic table avoids.

### 2. Trash hides a link through the note and its ancestor folders

A link to a note is hidden while any of these holds:

- the note's `deleted_at` is set;
- the note has a tombstone (a `note-removed-v1` was applied);
- the note's folder, or any ancestor folder, has `deleted_at` set or a tombstone, as in [ADR 0056](0056-note-folder-events-for-link-visibility.md) section 2.

Restoring the note clears its `deleted_at`, and the link shows again. Restoring a folder that holds the note shows the link again, when the folder's own events have made the chain live ([ADR 0056](0056-note-folder-events-for-link-visibility.md)).

Trash never deletes or changes a link row. Trashing a note or a folder changes only the projection's row for that note or folder. `pinned` and `archived` do not hide a link.

Permanent delete, purge and a cross-owner move remove the note. The removal deletes the owner's links to that note, in the same transaction as the tombstone. A link another person created stays as a hidden row until its creator deletes it, as in [ADR 0031](0031-cross-entity-links.md). A cross-owner move creates a copy under a new id, and it does not carry links to the new id ([ADR 0053](0053-notes-module.md) section 7). The user links the new note again.

A note whose folder row is not yet present is stored and hidden until the folder row arrives ([ADR 0056](0056-note-folder-events-for-link-visibility.md) section 3). A missing folder row hides a link; it never shows one.

We chose a computed chain for the folder part because [ADR 0053](0053-notes-module.md) section 4 and [ADR 0034](0034-files-access-model-trash-and-versions.md) already hide children through the ancestor chain. A link and a note then agree on what is in trash. Rejected alternative: a mark on every linked note under a trashed folder, which costs one write per child, as [ADR 0053](0053-notes-module.md) section 4 rejected.

### 3. Both ends of a link must be visible to the caller

A link is listed only when the caller sees both ends. This is the rule of [ADR 0031](0031-cross-entity-links.md) and [ADR 0049](0049-files-as-linkable-entities.md) section 3.

A note end is visible to:

- the owner, for a personal note;
- every member of the owning family, for a family note ([ADR 0053](0053-notes-module.md) section 1), through the existing family membership check;
- a sharee with a row in `relations.linkable_note_share` whose `is_removed` is false, while the note is not hidden by Decision 2. The `view` and `edit` levels are equal for visibility.

A sharee who loses the share ([ADR 0054](0054-note-sharing.md) section 4) stops seeing the note end at once, because the share row is a tombstone. No link row changes.

A sharee in a trashed folder does not see the link, because the folder is hidden for them too (Decision 2).

The other end follows its own rule. A calendar event end follows [ADR 0031](0031-cross-entity-links.md), including its guests. A file or folder end follows the owner rule of [ADR 0049](0049-files-as-linkable-entities.md) section 3. A sharee who is outside the file's family does not see a file end, and does not learn that the file exists.

A link that is hidden from the caller by either end is not listed, and the caller gets the same response for a link that does not exist. A request for a link with a hidden or unknown end answers `404`, as in [ADR 0031](0031-cross-entity-links.md) and [ADR 0049](0049-files-as-linkable-entities.md).

The folder rows that Decision 2 needs are read by a sharee through the rule of [ADR 0056](0056-note-folder-events-for-link-visibility.md) section 4. That rule exposes the folder ids, parent ids and trash state of the sharer's folder tree to the sharee. It exposes no names.

We chose this rule because it is the one the notes module already applies to a note ([ADR 0054](0054-note-sharing.md) section 5). Rejected alternative: a per-link grant, which would add a second access model for the same data.

### 3b. Who may create and delete a link with a note end

Creating and deleting a link that has a note end is allowed to:

- the owner of a personal note;
- any member of the owning family, for a family note ([ADR 0053](0053-notes-module.md) section 1);
- a sharee with `edit` ([ADR 0054](0054-note-sharing.md) section 2).

A sharee with `view` can list the links and cannot create or delete one. For a note the caller can see but may not link, the request answers `403 FORBIDDEN`. For a note the caller cannot see, it answers `404`, as in Decision 3.

Anyone allowed to create a link with a note end may delete any link with that end, not only a link they created. The link row stays in the creator's context ([ADR 0031](0031-cross-entity-links.md)). The policy on `relations.cross_entity_link` for rows with a note end is widened so that the note owner and `edit` sharees can delete, and the owner, family members and `view` sharees can read, subject to the both-ends rule of Decision 3.

Two known gaps follow from this rule:

- A link that a sharee made to a file of their own is hidden from the note owner, because the owner cannot see the file end ([ADR 0049](0049-files-as-linkable-entities.md) section 3). The sharee still sees it. The owner cannot remove it, and [OG-239](https://linear.app/offgridos/issue/OG-239) decides how such rows are cleaned up.
- A revoked share hides the sharee's links at once, and the rows stay. Their cleanup is part of [OG-239](https://linear.app/offgridos/issue/OG-239).

We chose "edit sharees may link" because a link changes the linked items of a note. A view sharee should not change that without write access. Rejected alternatives: view sharees may link, which lets a reader change the note's linked items; only the creator may delete, which leaves the owner unable to remove a sharee's link to their own note.

### 4. Pairs in scope

Links with a note end are allowed for two pairs:

- note and file, including a folder end, under [ADR 0049](0049-files-as-linkable-entities.md);
- note and calendar event.

`linkableEntityTypeSchema` in `packages/contracts` gains `note`. That change is part of [OG-239](https://linear.app/offgridos/issue/OG-239) and the contracts work. Zod refuses a note-to-note link at the boundary. Note-to-note links, links to lists and mentions are out of scope. A folder of notes is not a link end: the folder appears only in the rules of Decision 2, never as the end of a link. Mentions are decided in [OG-234](https://linear.app/offgridos/issue/OG-234).

The "N backlinks" chip on a note is the count of visible links returned by the list API. It stores nothing extra.

### 5. "Set a time" on a note

Setting a time for a note creates a calendar event and links it to the note. The owner of this step is the web app (`apps/main-web`), as the client that orchestrates it. It calls the calendar create-event API, then `POST /api/links` with the new event id and the note id.

These two calls are not one database transaction. A module touches only its own schema and calls no other module ([CLAUDE.md](../../CLAUDE.md) non-negotiables), and main-server only wires modules. "One user action" means one save in the dialog. If the link step fails, the event stays, and the UI shows a retry ([OG-254](https://linear.app/offgridos/issue/OG-254)). A retry is safe, because `POST /api/links` returns `200` for a pair that already exists ([ADR 0031](0031-cross-entity-links.md)).

The calendar that receives the event is the note owner's calendar for a personal or family note. For an `edit` sharee it is the sharee's own calendar, because the note owner's calendar is not theirs.

We chose the web app as the orchestrator because it is the only place that holds both calls without a module calling another. Rejected alternatives: a main-server endpoint that creates the event and the link in one call, which puts module logic in the server process and breaks [.claude/rules/main-server.md](../../.claude/rules/main-server.md); the calendar module accepting a link request and publishing it for relations to apply, which makes the link async and hides it from "shows in linked items" right away; relations creating the event, which writes calendar data from another module.

### 6. Scope and consequences for the rest of the design

Notes are linkable under the files pattern ([ADR 0049](0049-files-as-linkable-entities.md)). The cost is a second and third projection in relations, next to the calendar and file ones. The chain walk for folders is decided in [ADR 0056](0056-note-folder-events-for-link-visibility.md).

Titles are personal data. They are carried in the projection and in the link list response for ends the caller sees, and nowhere else.

## Consequences

- Easier: a note link follows the same trash, restore, move and sharing rules as the note itself, with no copy of the content.
- Easier: the link table and the link API stay generic. A note adds two projections and their subscribers, not a new join table.
- Harder: relations holds four projections for links (calendar, file, folder, note) plus the note share projection. The list query reads them all.
- Harder: the folder chain walk runs on every list of note links ([ADR 0056](0056-note-folder-events-for-link-visibility.md)). It is bounded by the depth cap and the number of links shown.
- Harder: sharee visibility is not exactly the owner's view. Decision 3b leaves two gaps (a sharee's file link hidden from the owner; revoked-share rows), recorded above.
- Consequence: a permanent removal deletes the owner's links to the note. Links by other people stay hidden until their creator deletes them.
- Consequence: the notes events need the payloads of [ADR 0053](0053-notes-module.md) section 6, and the share events need [ADR 0054](0054-note-sharing.md) section 6. A later payload change needs its own ADR.
- Follow-up ([OG-226](https://linear.app/offgridos/issue/OG-226)): feature scenarios for a note link, trash and restore, sharee visibility and the 403 and 404 cases.
- Follow-up ([OG-239](https://linear.app/offgridos/issue/OG-239)): the two note projections and the folder projection of [ADR 0056](0056-note-folder-events-for-link-visibility.md), their migrations, the `note` type in the link schema and the constraint on `cross_entity_link`, the chain walk, the RLS widening of Decision 3b, cleanup of rows left by a revoked share or a sharee's file link, and tests (trash hides and restore shows; a view sharee lists only; a share removal hides; a late create or update after a tombstone is ignored; replay and idempotency by source version; a cross-owner move deletes links).
- Follow-up ([OG-252](https://linear.app/offgridos/issue/OG-252)): the web links UI and the backlinks chip. Follow-up ([OG-254](https://linear.app/offgridos/issue/OG-254)): "Set a time" in the web app.
- Follow-up: the notes events and the share events must be published with the payloads named here, under [OG-227](https://linear.app/offgridos/issue/OG-227).

## Links

- [ADR 0009](0009-table-ownership-scopes.md): table ownership scopes.
- [ADR 0011](0011-restricted-event-access-and-retention.md): restricted event access and retention.
- [ADR 0013](0013-projections-for-other-modules-only.md): projections for other modules only.
- [ADR 0021](0021-family-membership.md): family membership.
- [ADR 0031](0031-cross-entity-links.md): cross-entity links.
- [ADR 0034](0034-files-access-model-trash-and-versions.md): files access model, trash and versions.
- [ADR 0049](0049-files-as-linkable-entities.md): files as linkable entities, the template for this ADR.
- [ADR 0053](0053-notes-module.md): notes module.
- [ADR 0054](0054-note-sharing.md): note sharing.
- [ADR 0056](0056-note-folder-events-for-link-visibility.md): note folder events for link visibility.
- [.claude/rules/main-server.md](../../.claude/rules/main-server.md): the rules for the server process.
