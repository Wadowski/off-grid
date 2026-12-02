# 0049. Files as linkable entities

- **Status:** Accepted

## Context

[ADR 0031](0031-cross-entity-links.md) lets notes and files link to calendar events. It stores a link as a pair of `(entity_type, entity_id)` ends, reads each title from a read-only projection at list time, and hides a link while its other end is removed. It projects only calendar events, as `relations.linkable_entity`, which has the columns `entity_type`, `entity_id`, one owner, `title`, `source_version` and `is_removed`. That table has no parent, no folder flag and no trash marker, so it cannot show whether a file is inside a trashed folder.

The files module ([ADR 0034](0034-files-access-model-trash-and-versions.md)) stores files and folders in one tree. A file or folder can be trashed by its root, so its descendants are hidden through the ancestor chain, and restored later ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 6). A link to a file must follow the same rules: hidden while the file or an ancestor is in trash, shown again after restore, and never deleted by trash.

The architecture handoff, "Offgrid: Architecture Handoff for Initial Implementation" (https://claude.ai/artifact/KijQnrRhaCJCLk7Gqf8wP8), sets the shape this ADR follows:

- a. The relations module owns one generic cross-link table, not one join table per pair of types.
- b. Entities refer to links by type and id.
- c. Projections are narrow, read-only copies, one per consumer, and each row stores the source version.
- d. The File entity has `parent_file_id`, `mime_type`, `size`, `storage_path` and `is_folder`.
- e. Links appear as file links in notes, calendar events and file details.

This ADR keeps (a) to (c) and (e). The handoff names the parent field `parent_file_id`. The file event payload names it `parentId`, and this ADR uses the payload names, as the rest of the event contracts do. The handoff also lists `mime_type`, `size` and `storage_path` on the File entity. The projection does not copy them, for the reasons in Decision 2.

Public share links, sharing outside a family and guest access to files are out of scope. [ADR 0034](0034-files-access-model-trash-and-versions.md) requires a separate ADR for each of them.

## Decision

### 1. A file or folder is a link target through a narrow projection

Relations keeps a projection of files and folders, `relations.linkable_file`, one row per file or folder id. It is fed only by the three file events of the files module, which are defined in `packages/contracts/src/file-event-payload-schema.ts` and in the event definitions beside it:

- `file-created-v1`
- `file-updated-v1`
- `file-removed-v1`

No new event version is needed. `file-updated-v1` already carries `deletedAt`, so trashing publishes it with `deletedAt` set, and restoring publishes it with `deletedAt` cleared. The projection sees both without a new event. The generic table `relations.cross_entity_link` is unchanged. Its ends are a type and an id, as in [ADR 0031](0031-cross-entity-links.md), and the new type is `file`.

The projection holds exactly these fields:

| Field                                | Source in the payload            | Why it is needed                                                                                         |
| ------------------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `file_id`                            | `fileId`                         | The id a link end refers to.                                                                             |
| `owner_user_id` or `owner_family_id` | `ownerUserId` or `ownerFamilyId` | Exactly one is set. The visibility rule in Decision 4 needs the owner.                                   |
| `parent_id`                          | `parentId`                       | The ancestor walk in Decision 3 follows it. It is null at the drive root.                                |
| `is_folder`                          | `isFolder`                       | A folder is a valid target. The link end shows a folder icon, and the folder rules differ in Decision 5. |
| `name`                               | `name`                           | The title of a link end. A folder's title is its name too.                                               |
| `deleted_at`                         | `deletedAt`                      | The trash rule in Decision 3 hides a link while this is set.                                             |
| `source_version`                     | `version`                        | The ordering rule of [ADR 0031](0031-cross-entity-links.md): a change with a lower version is ignored.   |

The projection does not copy contents, bytes, versions, size, drive id or current version id. A link needs none of them. The projection stores `name` because a link title is read from it, and no link row stores a name. A name is returned only for an end the caller can see and that is not hidden by trash ([ADR 0011](0011-restricted-event-access-and-retention.md), [ADR 0034](0034-files-access-model-trash-and-versions.md) section 9).

A `file-removed-v1` event does not delete the row. It keeps the row as a tombstone and sets `deleted_at` and `source_version` to the removal version, so a late create or update with a lower version is ignored. A tombstone is hidden the same way a trashed row is hidden. The projection is written only by the relations subscribers, with `onFailure: "halt"` as in [ADR 0031](0031-cross-entity-links.md).

We chose this because a file needs three fields that calendar does not have, `parent_id`, `is_folder` and `deleted_at`. Widening `relations.linkable_entity` with nullable file-only columns would give every calendar row unused columns, and the ancestor walk needs a self-referencing key that events do not have. The table name is decided here; its migration belongs to the issue that adds the link type (OG-211), which uses the `new-migration` skill. Rejected alternatives: a second copy of the whole file row, which would copy names and bytes that a link does not need, and a separate projection per link type.

### 2. Trash hides a link through the ancestor chain

A link to a file or folder is hidden while that file or folder, or any ancestor, has `deleted_at` set in the projection. The chain is computed at list time with a recursive query over the projected `parent_id`, the same approach [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 uses in the files module. Relations does not read the files module. The query caps its depth and stops on a repeated id. Cycles are not expected, because the files module refuses a move into a folder's own subtree ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 8), but the cap protects the query if one ever appears.

Trash never deletes or changes a link. Trashing a file sets `deleted_at` on that file's row only. Its links are hidden, because the chain reaches the trashed row. Restoring the file clears `deleted_at` and the links show again.

The restore case of [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 works without a special rule. A restore moves the selected item to the drive root, and it sets `deleted_at` on each remaining child of the trashed ancestor. Each change is a `file-updated-v1` event, so the projection follows each item. After the restore, the selected item's links show again, and the links of the remaining children stay hidden as they are in trash.

Purge publishes `file-removed-v1` for each purged file, so its links are hidden by the tombstone in Decision 1.

Missing ancestor rows fail closed. If a file's parent is not yet in the projection, the file is not visible until the parent row exists. A link is shown only when its end and every ancestor are present and not trashed.

We chose a computed chain because [ADR 0034](0034-files-access-model-trash-and-versions.md) already hides descendants that way, so a link and the file agree on what is in trash. Rejected alternative: marking every descendant in the projection, which costs one write per item on trash, as [ADR 0034](0034-files-access-model-trash-and-versions.md) rejected for the files module. Also rejected: a new "subtree trashed" event, which needs a contracts change and a fan-out of writes.

### 3. Both ends of a link must be visible

A link is shown only when both of its ends are visible to the caller. This is the rule of [ADR 0031](0031-cross-entity-links.md), extended to files:

- A file or folder end is visible to a member of the owning family, when the owner is a family, or to the user who owns it, when the owner is a user. The check is done by the owner rule in the projection, as the other row policies of the relations module are.
- The guest rule of [ADR 0031](0031-cross-entity-links.md) and [ADR 0029](0029-event-guest-access.md) applies to calendar events only. A guest of an event sees the event end of a link, not a file end. A file end is visible only under the owner rule above.

A link is shown to the caller only when the caller can see both ends. A link between a visible event and a file the caller cannot see is not listed, and the caller cannot learn that the file exists. An attempt to create such a link answers `404`, as in [ADR 0031](0031-cross-entity-links.md).

We chose the owner rule for files because the files module already defines who can read a file ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 3). Relations needs no more than that rule. Rejected alternative: a per-link grant, which would add a second access model for the same data.

### 4. A folder is a link target with its own rules

A link may point at a folder. The rule that the target must be a file (`is_folder = false`) is removed. The rules for a folder are:

- The title is the folder's `name`.
- Visibility follows the same owner rule as a file in Decision 3.
- A folder link is hidden while the folder or any ancestor has `deleted_at`, as in Decision 2.
- A link to a folder grants no access to the folder's contents. The link does not list descendants, and a caller who sees a folder link does not see its files unless the files module lets them see those files.

A cross-owner move of a folder ([ADR 0037](0037-cross-owner-move-copy-and-removal.md)) copies the subtree under new ids and removes the source. A link to the old folder id is therefore hidden by the tombstone of the removed source. It is not moved to the copy. The user who wants the link on the new folder creates it again.

We chose to make folders valid targets with one table, one event and one visibility rule, because a folder is a file row with `is_folder` set ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 5). Rejected alternative: a separate `folder` link type, which would duplicate the contract, the projection and the type enum for the same rule.

### 5. No new event version

This ADR adds no event, no event version and no change to `packages/contracts`. The projection in Decision 1 is built only from the three existing file events, and their payload is defined in `packages/contracts/src/file-event-payload-schema.ts`. Any change to that payload, or any new event, needs its own ADR and version.

### 6. Scope

The following are out of scope for this ADR:

- Public share links.
- Sharing outside a family.
- Guest access to files.
- Link types for notes, Smart Lists and the Meal Planner.

Each of them needs its own decision. Public share links and guest access to files need a separate ADR, as [ADR 0034](0034-files-access-model-trash-and-versions.md) requires.

## Consequences

- Easier: a file or folder link follows the same trash and restore rules as the file tree, with no new event and no copy of file contents.
- Easier: the link table and the link API stay generic. A new link type adds one projection and one subscriber, not a new join table.
- Harder: relations keeps a second projection next to `relations.linkable_entity`. The two have different columns, so the list query reads both.
- Harder: the ancestor walk runs on every list of links to files. It is bounded by the depth cap and by the number of links shown, and the indexes on `parent_id` and `owner_*` must be added with the projection.
- Consequence: a link to a file that is moved to another owner is hidden, not moved. Users must link the copy again.
- Consequence: links from another person to a file that is later removed remain as hidden tombstone rows until their owner deletes them, as in [ADR 0031](0031-cross-entity-links.md).
- Follow-up (OG-210): scenarios for a folder link, hiding on trash and restore, and a folder link that does not expose its contents.
- Follow-up (OG-211): the projection table, the link end schema with `isFolder`, link-create validation that accepts files and folders, and tests for a folder link, a trashed folder and a file under a trashed folder.
- Follow-up: the handoff's `mime_type`, `size` and `storage_path` are not part of the link projection, and nothing in this ADR depends on them.

## Links

- [ADR 0002](0002-outbox-events-and-projections.md): outbox events and projections.
- [ADR 0009](0009-table-ownership-scopes.md): table ownership scopes.
- [ADR 0011](0011-restricted-event-access-and-retention.md): restricted event access and retention.
- [ADR 0013](0013-projections-for-other-modules-only.md): projections for other modules only.
- [ADR 0021](0021-family-membership.md): family membership.
- [ADR 0029](0029-event-guest-access.md): event guest access.
- [ADR 0031](0031-cross-entity-links.md): cross-entity links.
- [ADR 0034](0034-files-access-model-trash-and-versions.md): files access model, trash and versions.
- [ADR 0037](0037-cross-owner-move-copy-and-removal.md): cross-owner moves copy the subtree and remove the source.
- Event payload: `packages/contracts/src/file-event-payload-schema.ts`.
- Architecture handoff: https://claude.ai/artifact/KijQnrRhaCJCLk7Gqf8wP8
