# 0049. Files as linkable entities

- **Status:** Accepted
- **Amended by:** [ADR 0060](0060-generic-linkable-entity-kinds.md)

## Context

[ADR 0031](0031-cross-entity-links.md) lets notes and files link to calendar events. It stores a link as a pair of `(entity_type, entity_id)` ends, reads each title from a read-only projection at list time, and hides a link while its other end is removed. It projects only calendar events, as `relations.linkable_entity`, which has the columns `entity_type`, `entity_id`, one owner, `title`, `source_version` and `is_removed`. That table has no parent, no folder flag and no trash marker, so it cannot show whether a file is inside a trashed folder.

The files module ([ADR 0034](0034-files-access-model-trash-and-versions.md)) stores files and folders in one tree. A file or folder can be trashed by its root, so its descendants are hidden through the ancestor chain, and restored later ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 6). A link to a file must follow the same rules: hidden while the file or an ancestor is in trash, shown again after restore, and never deleted by trash.

The architecture handoff for the initial implementation sets the shape this ADR follows. It asks for:

- a. one generic cross-link table in the relations module, not one join table per pair of types;
- b. links that refer to their entities by type and id;
- c. narrow, read-only projections, one per consumer, where each row stores the source version;
- d. a File entity with a parent reference, `mime_type`, `size`, `storage_path` and an `is_folder` flag;
- e. links shown as file links in notes, calendar events and file details.

This ADR keeps (a) to (c) and (e). The handoff names the parent field `parent_file_id`. The file event payload names it `parentId`, and this ADR uses the payload names, as the rest of the event contracts do. The handoff also lists `mime_type`, `size` and `storage_path` on the File entity. The projection does not copy them, for the reasons in Decision 1.

Public share links, sharing outside a family and guest access to files are out of scope. [ADR 0034](0034-files-access-model-trash-and-versions.md) requires a separate ADR for each of them.

## Decision

### 1. A file or folder is a link target through a narrow projection

Relations keeps a projection of files and folders, `relations.linkable_file`, one row per file or folder id. It is fed only by the three file events of the files module:

- `file-created-v1` and `file-updated-v1`, whose payload is defined in `packages/contracts/src/file-event-payload-schema.ts`;
- `file-removed-v1`, whose payload is defined in `packages/contracts/src/file-removed-payload-schema.ts`.

The removed payload has only `fileId`, `driveId`, the owner fields and `version`. It has no `name`, `parentId`, `isFolder` or `deletedAt`. The projection therefore takes the tombstone's `deleted_at` from the event envelope's `occurredAt`, the time the removal was published.

`file-updated-v1` carries `deletedAt`. Trashing publishes it with `deletedAt` set (`modules/files/src/application/trash/trash-file.ts`), and restoring publishes it with `deletedAt` cleared (`modules/files/src/application/trash/restore-file.ts`). The projection sees both without a new event. Both writes bump `version` in the files module, so the projection orders them as any other update.

No new event version is needed, and this ADR adds no event and no change to `packages/contracts`. Any change to a file payload, or any new event, needs its own ADR and version. This is a deliberate choice: [ADR 0031](0031-cross-entity-links.md) lists "its own event and ADR" as the follow-up for each new linkable type, and this ADR departs from that for files, because the files module already publishes the three events the projection needs.

The generic table `relations.cross_entity_link` is unchanged. Its ends are a type and an id, as in [ADR 0031](0031-cross-entity-links.md), and the new type is `file`.

The projection holds exactly these fields:

| Field                                | Source in the payload                      | Why it is needed                                                                                       |
| ------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `file_id`                            | `fileId`                                   | The id a link end refers to.                                                                           |
| `owner_user_id` or `owner_family_id` | `ownerUserId` or `ownerFamilyId`           | Exactly one is set. The visibility rule in Decision 3 needs the owner.                                 |
| `parent_id`                          | `parentId`                                 | The ancestor walk in Decision 2 follows it. It is null at the drive root.                              |
| `is_folder`                          | `isFolder`                                 | A folder is a valid target. The link end shows a folder icon, and the folder rules are in Decision 4.  |
| `name`                               | `name`                                     | The title of a link end. A folder's title is its name too.                                             |
| `deleted_at`                         | `deletedAt`, or `occurredAt` for a removal | The trash rule in Decision 2 hides a link while this is set.                                           |
| `source_version`                     | `version`                                  | The ordering rule of [ADR 0031](0031-cross-entity-links.md): a change with a lower version is ignored. |

The projection does not copy contents, bytes, versions, size, drive id or current version id. A link needs none of them. The projection stores `name` because a link title is read from it, and no link row stores a name. A name is returned only for an end the caller can see and that is not hidden by trash ([ADR 0011](0011-restricted-event-access-and-retention.md), [ADR 0034](0034-files-access-model-trash-and-versions.md) section 9).

Ordering follows the event bus's source-version classification. A row that does not yet exist accepts version 1 and treats any higher version as a gap. An existing row ignores a duplicate or a lower version and treats a gap as an error that halts the subscriber, as the family projection does ([ADR 0031](0031-cross-entity-links.md)).

A `file-removed-v1` event does not delete the row. It keeps the row as a tombstone and sets `deleted_at` from `occurredAt` and `source_version` to the removal version, so a late create or update with a lower version is ignored. A tombstone is hidden the same way a trashed row is hidden. When the removal arrives for a file id that has no row, the handler skips it: it writes nothing, so no row is created with a null name or a null `is_folder`. A skip is a normal return, not an error, so with `onFailure: "halt"` it does not stall the subscriber. A gap on an existing row still halts, as above.

On permanent removal, as in [ADR 0031](0031-cross-entity-links.md), the removal handler deletes every link that the file's owner can see, in the same transaction as the tombstone. Links created by other people to that file remain as hidden rows until their creator deletes them, because the removal runs in the file owner's context.

The projection is written only by the relations subscribers, with `onFailure: "halt"` as in [ADR 0031](0031-cross-entity-links.md).

We chose this because a file needs three fields that calendar does not have, `parent_id`, `is_folder` and `deleted_at`. Widening `relations.linkable_entity` with nullable file-only columns would give every calendar row unused columns, and the ancestor walk needs a self-referencing key that events do not have. The table name is decided here; its migration belongs to the issue that adds the link type (OG-211), which uses the `new-migration` skill. Rejected alternatives: a second copy of the whole file row, which would copy names and bytes that a link does not need, and a separate projection per link type.

### 2. Trash hides a link through the ancestor chain

A link to a file or folder is hidden while that file or folder, or any ancestor, has `deleted_at` set in the projection. The chain is computed at list time with a recursive query over the projected `parent_id`, the same approach [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 uses in the files module. Relations does not read the files module. The query caps its depth and stops on a repeated id. The module rules forbid raw SQL, so the relations module walks the chain one depth level at a time with the Prisma client, one query per level for all ends of a list, instead of one recursive query. Cycles are not expected, because the files module refuses a move into a folder's own subtree ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 8), but the cap protects the query if one ever appears.

Trash never deletes or changes a link. Trashing a file sets `deleted_at` on that file's row only. Its links are hidden, because the chain reaches the trashed row. Restoring the file clears `deleted_at` and the links show again.

Restore is handled by the chain, with one gap to record. The restore code in the files module (`restore-file.ts`) writes only the selected item: it moves that item to the drive root and clears its `deleted_at`, and it publishes one `file-updated-v1` for it. It does not write `deleted_at` on the remaining children of the trashed ancestor, although [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 describes that write. No child events are published. This ADR does not depend on the child write: the children stay hidden because their ancestor is still in trash. The mismatch between [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 and the restore code is a follow-up to resolve in the files module, not in this ADR.

Purge publishes `file-removed-v1` for each purged file, so its owner's links are deleted and other people's links are hidden, as in Decision 1.

A missing ancestor row does not halt the projection. A file whose parent row is not yet present is stored and hidden until the parent row arrives. The subscriber does not check the parent when it writes a child. A link is shown only when its end and every ancestor are present and not trashed.

We chose a computed chain because [ADR 0034](0034-files-access-model-trash-and-versions.md) already hides descendants that way, so a link and the file agree on what is in trash. Rejected alternative: marking every descendant in the projection, which costs one write per item on trash, as [ADR 0034](0034-files-access-model-trash-and-versions.md) rejected for the files module. Also rejected: a new "subtree trashed" event, which needs a contracts change and a fan-out of writes.

### 3. Both ends of a link must be visible

A link is shown only when both of its ends are visible to the caller. This is the rule of [ADR 0031](0031-cross-entity-links.md), extended to files.

- A file or folder end is visible to a member of the owning family when the owner is a family, or to the user who owns it when the owner is a user. The projection carries the owner in `owner_family_id` and `owner_user_id`, exactly one of which is set. The row-level policy checks those columns against the request context. The table is family/user dual-scope under [ADR 0009](0009-table-ownership-scopes.md), like `relations.linkable_entity`, whose owner is `family_id` or `user_id` in [ADR 0031](0031-cross-entity-links.md). The membership check that a family owner relies on depends on [ADR 0021](0021-family-membership.md), which is still Proposed. This rule is therefore accepted only as far as that ADR is.
- The guest rule of [ADR 0031](0031-cross-entity-links.md) and [ADR 0029](0029-event-guest-access.md) applies to calendar events only. A guest of an event sees the event end of a link, not a file end. A file end is visible only under the owner rule above.

A link is shown to the caller only when the caller can see both ends. A link between a visible event and a file the caller cannot see is not listed, and the caller cannot learn that the file exists. An attempt to create such a link answers `404`, as in [ADR 0031](0031-cross-entity-links.md).

We chose the owner rule for files because the files module already defines who can read a file ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 3). Relations needs no more than that rule. Rejected alternative: a per-link grant, which would add a second access model for the same data.

### 4. A folder is a link target with its own rules

A link may point at a folder. [ADR 0031](0031-cross-entity-links.md) allows only calendar events as link ends today. This ADR adds file and folder ends. The rules for a folder are:

- The title is the folder's `name`.
- Visibility follows the same owner rule as a file in Decision 3.
- A folder link is hidden while the folder or any ancestor has `deleted_at`, as in Decision 2.
- A link to a folder grants no access to the folder's contents. The link does not list descendants, and a caller who sees a folder link does not see its files unless the files module lets them see those files.

A cross-owner move of a folder ([ADR 0037](0037-cross-owner-move-copy-and-removal.md)) copies the subtree under new ids and removes the source with one `file-removed-v1` per entry. A link to the old folder id is not moved to the copy. The user who wants the link on the new folder creates it again.

The decision for a cross-owner move is that it is treated as a removal for the old owner: the file owner's links are deleted, as in Decision 1. The `file-removed-v1` payload has no reason field, so the handler cannot tell a cross-owner move from a purge, and this decision keeps the released payload unchanged. Hiding links through a move instead would need a reason on the removal event, which is a new event version and its own ADR. That change is a follow-up and is not part of this ADR.

We chose to make folders valid targets with one table, one event and one visibility rule, because a folder is a file row with `is_folder` set ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 5). Rejected alternative: a separate `folder` link type, which would duplicate the contract, the projection and the type enum for the same rule.

### 5. Scope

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
- Harder: the ancestor walk runs on every list of links to files. It is bounded by the depth cap and by the number of links shown, and the indexes on `parent_id` and the owner columns must be added with the projection.
- Consequence: a permanent removal deletes the file owner's links. Links created by other people to that file remain as hidden rows until their creator deletes them, as in [ADR 0031](0031-cross-entity-links.md).
- Consequence: a cross-owner move deletes the old owner's links, because the removal event cannot tell a move from a purge (Decision 4). Hiding links through a move is a follow-up that needs a new event version.
- Follow-up: the restore code and [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 disagree on writing `deleted_at` to the remaining children on restore. The files module must settle it. This ADR does not depend on the outcome.
- Follow-up (OG-210): scenarios for a folder link, hiding on trash and restore, and a folder link that does not expose its contents.
- Follow-up (OG-211): the projection table, the link end schema with `isFolder`, link-create validation that accepts files and folders, and tests for a folder link, a trashed folder and a file under a trashed folder.
- Follow-up: the handoff's `mime_type`, `size` and `storage_path` are not part of the link projection, and nothing in this ADR depends on them.

## Links

- [ADR 0002](0002-outbox-events-and-projections.md): outbox events and projections, superseded by [ADR 0010](0010-pluggable-event-transport.md).
- [ADR 0009](0009-table-ownership-scopes.md): table ownership scopes, partly superseded by [ADR 0017](0017-shared-database-roles-and-prisma-migrate.md).
- [ADR 0011](0011-restricted-event-access-and-retention.md): restricted event access and retention.
- [ADR 0013](0013-projections-for-other-modules-only.md): projections for other modules only.
- [ADR 0021](0021-family-membership.md): family membership, still Proposed.
- [ADR 0029](0029-event-guest-access.md): event guest access.
- [ADR 0031](0031-cross-entity-links.md): cross-entity links.
- [ADR 0034](0034-files-access-model-trash-and-versions.md): files access model, trash and versions.
- [ADR 0037](0037-cross-owner-move-copy-and-removal.md): cross-owner moves copy the subtree and remove the source.
- Event payloads: `packages/contracts/src/file-event-payload-schema.ts` and `packages/contracts/src/file-removed-payload-schema.ts`.
