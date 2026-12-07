# 0056. Note folder events for link visibility

- **Status:** Accepted

## Context

[ADR 0055](0055-notes-as-linkable-entities.md) hides a link to a note while the note's folder, or any ancestor folder, is in trash. Relations has to know which folders are trashed and how they nest. The folders of the notes module have a parent, a trash state and an owner, and nothing else that a link needs ([ADR 0053](0053-notes-module.md) section 3).

[ADR 0053](0053-notes-module.md) publishes three note events and no folder event. Its section 6 fixes that list. A trashed folder hides its children through the ancestor chain, and only the folder's own row changes ([ADR 0053](0053-notes-module.md) section 4). Relations therefore sees no change when a folder is trashed, restored, moved or purged. Closing the gap with a mark on every child note would cost a write per note, which [ADR 0053](0053-notes-module.md) section 4 rejects. Reading the notes tables from relations would break [ADR 0013](0013-projections-for-other-modules-only.md) and the module boundaries.

The files module solves the same problem with one tree and one event per row ([ADR 0049](0049-files-as-linkable-entities.md) section 2). Its folder rows are the file rows, so their events already carry the parent. Notes have a separate folder table, so they need their own folder events.

This ADR adds three folder events to the notes module, and a projection of folders in relations. It does not change [ADR 0053](0053-notes-module.md). [ADR 0053](0053-notes-module.md) is Accepted and immutable except for its status, so this ADR extends its section 6 as a new decision. The three events are new event types at version 1. No released event version is edited.

The folder events are published by the notes module, and their payload is fixed here. The schemas in `packages/contracts`, the publishing code and the projection are not part of this ADR. They belong to a follow-up under the contracts work of [OG-227](https://linear.app/offgridos/issue/OG-227), and to [OG-239](https://linear.app/offgridos/issue/OG-239).

## Decision

### 1. Three folder events, with no names and no note ids

Each event carries `sourceVersion` as `version`, and the owner as `ownerUserId` or `ownerFamilyId`, as the note events do ([ADR 0053](0053-notes-module.md) section 6).

- `note-folder-created-v1`: `folderId`, the owner, `parentFolderId` or null, `version`. Published when a folder is created.
- `note-folder-updated-v1`: the same fields plus `deletedAt` or null, which is the trash state. Published when a folder is trashed, restored or moved to another parent. It is not published when a folder is renamed.
- `note-folder-removed-v1`: `folderId`, the owner and `version`, equal to the stored version plus 1, as `note-removed-v1` ([ADR 0053](0053-notes-module.md) section 6). Published when a folder is purged ([ADR 0053](0053-notes-module.md) section 4) and for each folder of a subtree that is removed by a cross-owner move ([ADR 0053](0053-notes-module.md) section 7).

No folder event carries a name, a note id, or a count. A folder name is personal data, as a note title is ([ADR 0053](0053-notes-module.md) section 6). Links need only structure and trash state, so the events carry only those. Consumers are restricted as in [ADR 0034](0034-files-access-model-trash-and-versions.md) section 9.

Every folder change that a link depends on is published, as one event for each change, in the notes module's transaction. Rename is the only folder change without an event, because no link depends on the name.

We chose three events, one per state, because a link needs the existence, the parent and the trash state of a folder, and a single event would send a name to consumers that do not need it. Rejected alternatives: a mark on each child note, which costs a write per child ([ADR 0053](0053-notes-module.md) section 4); a notes folder event that carries the names, which spreads personal text to every consumer; relations reading the notes tables, which breaks [ADR 0013](0013-projections-for-other-modules-only.md).

### 2. Relations keeps a folder projection

Relations keeps a projection of note folders, `relations.linkable_note_folder`, one row per folder id. It is fed only by the three folder events above, with `onFailure: "halt"`.

The projection holds exactly these fields:

| Field                                | Source in the payload                      | Why it is needed                                                                                                          |
| ------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `folder_id`                          | `folderId`                                 | The id that a note's `folder_id` refers to.                                                                               |
| `owner_user_id` or `owner_family_id` | `ownerUserId` or `ownerFamilyId`           | Exactly one is set. The sharee rule in Decision 4 needs the owner.                                                        |
| `parent_id`                          | `parentFolderId`, or null                  | The chain walk follows it. It is null at the root.                                                                        |
| `deleted_at`                         | `deletedAt`, or `occurredAt` for a removal | The trash rule of [ADR 0055](0055-notes-as-linkable-entities.md) section 2 hides a link while this is set.                |
| `source_version`                     | `version`                                  | The ordering rule of [ADR 0031](0031-cross-entity-links.md) and [ADR 0049](0049-files-as-linkable-entities.md) section 1. |

No name, count or flag is stored.

Ordering follows [ADR 0049](0049-files-as-linkable-entities.md) section 1. A row that does not exist accepts version 1 and halts on a higher version. An existing row ignores a duplicate or a lower version, and halts on a gap. A removal of a folder that has no row is a normal return and writes nothing. A removal keeps a tombstone: `deleted_at` is set from `occurredAt` and `source_version` from the removal version, so a late create or update with a lower version is ignored.

The projection is written only by relations subscribers ([ADR 0013](0013-projections-for-other-modules-only.md)). Its migration belongs to [OG-239](https://linear.app/offgridos/issue/OG-239), which uses the `new-migration` skill.

We chose a separate folder projection rather than reusing `relations.linkable_note`, because a folder has a parent, no title and no note id, and the two would share columns that stay empty for one of them.

### 3. A missing folder row hides the link

A note whose folder is not yet in the projection is stored and its link is hidden until the folder row arrives. The subscriber does not check the parent when it writes a child. A missing ancestor row also hides the link, and it never shows one.

The chain is walked at list time, as in [ADR 0049](0049-files-as-linkable-entities.md) section 2. Relations reads one depth level at a time, for all ends of a list in one query per level. The walk stops at the root, at a repeated id, or after the depth cap `FOLDER_MAX_DEPTH` of 5 plus one for the note itself ([ADR 0053](0053-notes-module.md) section 3). The module rules forbid raw SQL, so the walk is not a recursive query.

A note is hidden through its folder when any folder in its chain has `deleted_at` set, or has a tombstone.

### 4. A sharee can read the folder rows of the sharer's tree

A sharee cannot read the owner's folder rows under owner-only row-level security. Without them, the chain walk would find a missing ancestor for every shared note in a folder, and hide it. This ADR therefore extends the read policy of `relations.linkable_note_folder`: the SELECT policy also allows a caller who has a row in `relations.linkable_note_share` with `is_removed` false, whose owner columns equal the folder's owner columns ([ADR 0055](0055-notes-as-linkable-entities.md) section 1).

What this exposes is the folder ids, the parent ids and the trash state of every folder of the sharer's tree, including folders that hold no shared note. It exposes no name and no note id. A sharee of any note of a person can learn that person's folder structure, but not the names of the folders. This is a privacy tradeoff, and it is recorded here for the reviewer. It applies to the owner's folders and to family folders for a family note.

No SECURITY DEFINER function is added. [ADR 0054](0054-note-sharing.md) section 5 requires a new ADR for each one, and a function that answers "is this note hidden through its folder" would need its own review. Rejected alternatives:

- A SECURITY DEFINER function `note_chain_hidden(note_id)` that answers for the caller. It is a narrower exposure, but it needs its own ADR and its own review.
- A `hidden_by_folder` flag stored on each note row. It is a write per child on every folder trash, the cost that [ADR 0053](0053-notes-module.md) section 4 rejected.
- A read of only the sharee's own folder row, or of the direct folder only. It misses the ancestors, and so the trash of a parent folder would not hide a note.

The widened policy is for reads only. It gives a sharee no write to a folder row.

### 5. Which note changes publish a note-updated event

Two changes that a folder event does not cover move notes, so the note's own event carries the change.

- Purge of a trashed folder ([ADR 0053](0053-notes-module.md) section 4) moves each live note in it to no folder. The notes module publishes one `note-updated-v1` for each such live note, with `folderId` null, in the same transaction as the purge. Without it, the note would still point at a removed folder and stay hidden. A missing event fails closed (the link stays hidden), not open.
- A cross-owner move of a folder ([ADR 0053](0053-notes-module.md) section 7) copies the notes of the subtree and removes the originals. The originals publish `note-removed-v1`, and the folders publish `note-folder-removed-v1` as Decision 1 states.

Restoring a note whose folder is no longer live shows in its `folderId`, as [ADR 0053](0053-notes-module.md) section 4 already states, so the same event covers that case.

This is a bounded write for each purged folder's live notes. It is done once, by the notes module, and it is flagged for the reviewer.

### 6. Scope

This ADR does not decide:

- the publishing code, the contract schemas for the three events, and the projection migration ([OG-239](https://linear.app/offgridos/issue/OG-239) and the follow-up under [OG-227](https://linear.app/offgridos/issue/OG-227));
- the rename case, which no link depends on;
- the folder payloads of a future change, which need their own ADR and version.

## Consequences

- Easier: a link to a note follows the folder tree and its trash, with no per-child write on folder trash and no folder name in any link or event.
- Easier: the chain walk reuses the depth cap and the walk of [ADR 0049](0049-files-as-linkable-entities.md), so the two linkable types behave alike.
- Harder: the notes module publishes three more events and writes one `note-updated-v1` per live note of a purged folder. The notes implementation must do this, or the notes stay hidden.
- Harder: sharees can see the folder structure of a sharer's tree (ids, parents and trash state, not names). This is the privacy tradeoff of Decision 4. A reviewer must accept it or ask for a SECURITY DEFINER with its own ADR.
- Consequence: a folder event carries the folder's version, so folder events and the trash of its notes are ordered by the same counter rule as the other events ([ADR 0028](0028-calendar-event-time-and-versions.md)).
- Follow-up (contracts, under [OG-227](https://linear.app/offgridos/issue/OG-227)): the three folder event schemas in `packages/contracts`, the publishing in the notes module, and the purge update of Decision 5. A `new-event` task, to be created.
- Follow-up ([OG-239](https://linear.app/offgridos/issue/OG-239)): the folder projection table and its migration, its RLS policy (Decision 4), the chain walk and tests for these cases: folder trash hides a link; folder restore shows it; a nested chain; purge publishes `note-updated-v1` for each live note; a cross-owner folder move; a missing parent hides the link; a late event after a tombstone is ignored; a sharee in a trashed folder does not see the link; replay and idempotency by source version.

## Links

- [ADR 0013](0013-projections-for-other-modules-only.md): projections for other modules only.
- [ADR 0028](0028-calendar-event-time-and-versions.md): calendar event time and versions.
- [ADR 0031](0031-cross-entity-links.md): cross-entity links.
- [ADR 0034](0034-files-access-model-trash-and-versions.md): files access model, trash and versions.
- [ADR 0037](0037-cross-owner-move-copy-and-removal.md): cross-owner moves copy the subtree and remove the source.
- [ADR 0049](0049-files-as-linkable-entities.md): files as linkable entities.
- [ADR 0053](0053-notes-module.md): notes module, extended by section 6 of this ADR.
- [ADR 0054](0054-note-sharing.md): note sharing.
- [ADR 0055](0055-notes-as-linkable-entities.md): notes as linkable entities, which uses this ADR.
