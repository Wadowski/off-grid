# 0053. Notes module: ownership, content, organizing, trash, concurrent saves, events and moves

- **Status:** Accepted
- **Amended in part by:** [ADR 0054](0054-note-sharing.md) (one `SECURITY DEFINER` function for the share insert check, an exception to section 1)

## Context

The notes module is new. It keeps personal and family notes: a note has a title, markdown content and a color, and a person can sort notes into folders, tag them in the text, pin them and archive them. The module must follow the same rules as calendar and files: rows belong to one owner and are protected by row-level security (RLS), and the module keeps a local projection of family membership fed by events ([ADR 0009](0009-table-ownership-scopes.md), [ADR 0013](0013-projections-for-other-modules-only.md), [ADR 0021](0021-family-membership.md), [ADR 0022](0022-active-family-per-session.md), [ADR 0029](0029-event-guest-access.md), [ADR 0034](0034-files-access-model-trash-and-versions.md)).

The architecture handoff for the board describes a note with title, content and color, a list of user mentions per note, and note events. The board lists `note-created-v1` twice and has no `note-removed-v1`. The designs show collections, tags, a Pinned view, an Archived view and a Preview and Raw switch for the content. The schema, contracts, API and mention issues depend on one model, so this ADR fixes the rules before they are written: [OG-227](https://linear.app/offgridos/issue/OG-227) (contracts, OpenAPI, api-client) and [OG-228](https://linear.app/offgridos/issue/OG-228) (schema, migrations, RLS) implement them, and [OG-234](https://linear.app/offgridos/issue/OG-234) implements mentions.

This ADR does not decide per-note sharing ([OG-224](https://linear.app/offgridos/issue/OG-224)), notes as a linkable type ([OG-225](https://linear.app/offgridos/issue/OG-225), see [ADR 0031](0031-cross-entity-links.md) and [ADR 0049](0049-files-as-linkable-entities.md)), the Gherkin scenarios ([OG-226](https://linear.app/offgridos/issue/OG-226)), mention parsing and notification flow, or any UI.

## Decision

### 1. A note and a folder have one owner

A note and a folder are each owned by exactly one user or exactly one family. Their scope is `family-or-user` ([ADR 0009](0009-table-ownership-scopes.md)): the row holds exactly one of `user_id` or `family_id`, enforced by a CHECK constraint. The tables are `notes.note`, `notes.folder`, `notes.note_tag`, `notes.note_mention` and `notes.family_membership`. `note_tag` and `note_mention` carry the same owner columns, CHECK and RLS policy as `note`; `family_membership` is a projection with no user write path. A new family note belongs to the family that is active in the session ([ADR 0022](0022-active-family-per-session.md)). A personal note is visible to its owner only. A family note is visible to every member of the family, who can all read and write it, as with files ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 3). RLS enforces this, reading the local `notes.family_membership` projection fed by `family-member-added-v1` and `family-member-removed-v1`, with the same `halt` policy, `sourceVersion` ordering and bounded removal delay as files. A note or folder that is not visible to the caller is 404, never 403, so the API does not reveal that it exists ([ADR 0034](0034-files-access-model-trash-and-versions.md) sections 2 and 3). Guest write denial follows [ADR 0029](0029-event-guest-access.md), which applies to rows the caller can see. Writes never use `SECURITY DEFINER` functions.

We chose this because it repeats a tested pattern and keeps the first version small. Rejected alternatives: reading the `family` schema, which [ADR 0013](0013-projections-for-other-modules-only.md) forbids; a per-note access list, which belongs to OG-224.

### 2. Content is markdown text with fixed limits

A note has a `title`, a `content` and a `color`.

- `title` is text of at most 200 characters. It may be empty; the client then shows "Untitled".
- `content` is markdown stored as plain text, at most 200000 characters. The limit is the constant `NOTE_CONTENT_MAX_LENGTH` in `packages/contracts/src/constants.ts`, so the boundary schema and the module share one value. Content or a title over the limit is refused with 400 `VALIDATION_FAILED` at the zod boundary.
- `color` is one token of a fixed palette, stored as a short string, or null for none. The board's model already has a color, and a token keeps the choice independent of the theme.

The server never renders content to HTML. The client renders the Preview view and sanitizes it; Raw shows the text.

We chose this because plain markdown text supports the Raw view, search and diffs, and a generous limit makes a later change unlikely, since rows above a new lower limit would be a problem. Rejected alternatives: rich-text JSON, which has no Raw view and is harder to search; unbounded content.

### 3. Notes are organized by folders, tags, pinned and archived

- Folders are nested up to depth 5 (constant `FOLDER_MAX_DEPTH`). A folder name must be unique among the siblings of one owner; a repeat is 409 `NAME_TAKEN`. A note is in at most one folder; `folder_id` null means no folder.
- Tags are derived from the text, not edited on their own. On each save the server parses `#tag` from the content: `#` followed by 1 to 50 letters, digits, `_` or `-`, at the start of the text or after whitespace, outside code spans and code blocks, lowercased. The parser is a linear scan, not a backtracking regex. A `#` token whose name runs straight into a non-ASCII letter (`#café`) is ignored, not cut at the first non-ASCII letter, so no truncated tag is stored; punctuation after a tag (`#a,`) ends it. The result replaces the rows in `notes.note_tag` in the save transaction. Tags are for filtering only; the text is the source.
- `pinned` and `archived` are boolean flags on the note. Pinned notes sort first. Archived notes are hidden from the default list and are shown by an Archived filter.

We chose this because it matches the designs and keeps tags from drifting away from the text. Rejected alternatives: tags as separate entities that people manage, which adds a CRUD surface and a second source of truth; one level of folders, which does not fit the collections in the design.

### 4. Trash is a soft delete with a retention period

Trashing a note sets `deleted_at` and bumps its version. Restore clears `deleted_at`; the note returns to its folder when that folder is live, otherwise it has no folder. Trashing a folder marks that folder row only; its children are hidden because readers check the ancestor chain, as in [ADR 0034](0034-files-access-model-trash-and-versions.md) section 6 and [ADR 0041](0041-files-trash-purge-worker.md). Permanent delete is a hard delete by a person who may write the note, and any family member may do it for a family note.

Trashed notes stay for 30 days. The value is set by `OFFGRID_NOTES_TRASH_RETENTION_DAYS`, default 30, range 1 to 3650, validated with zod at startup so a bad value fails fast. A trashed folder is hard-deleted after the same period, and live notes inside it move to no folder, as in [ADR 0041](0041-files-trash-purge-worker.md). A daily purge worker in `src/workers/` removes older trash with the pattern of [ADR 0041](0041-files-trash-purge-worker.md): read-only policies keyed on a transaction setting, with each purge running as the owner. Trash and restore publish `note-updated-v1`; a restore that falls back to no folder shows in its `folderId`. Each hard-deleted note publishes `note-removed-v1`, whether by permanent delete, purge or a cross-owner move.

We chose this because a person can undo a mistake without the data staying forever, and it behaves like files. Rejected alternatives: hard delete only, which cannot be undone; a mark on every child of a folder, which costs a write per item.

### 5. Concurrent saves are checked by version

A note has an integer `version`, starting at 1 and rising by 1 on every write that changes the row ([ADR 0028](0028-calendar-event-time-and-versions.md)). A save of `title`, `content` or `color` carries `expectedVersion`. When it differs from the stored version, the save is refused with 409 `VERSION_CONFLICT`, a fixed message, and the current version in the body. The error never carries the content or the title. Pin, archive, move and trash do not carry `expectedVersion`, because they do not overwrite text, but they still bump `version`. There is no live co-editing.

We chose this because two people can edit one family note and the later one must not silently replace the earlier text. Rejected alternatives: last writer wins, which loses text; requiring `expectedVersion` on flags and moves too, which makes pinning fail because of an unrelated edit.

### 6. Events

The module publishes three events, each carrying `sourceVersion` ([ADR 0028](0028-calendar-event-time-and-versions.md)). OG-227 fixes the exact schemas in `packages/contracts`; these are the target payloads.

- `note-created-v1`: `noteId`, owner (`ownerUserId` or `ownerFamilyId`, as the files events), `folderId` or null, `title`, `version`.
- `note-updated-v1`: the same fields plus `pinned`, `archived` and `deletedAt` or null (the trashed state), `version`.
- `note-removed-v1`: `noteId`, owner and `version`, equal to the stored version plus 1.

No event carries content or tags. Titles are personal data, so event consumers are restricted as in [ADR 0034](0034-files-access-model-trash-and-versions.md) section 9, and logs never carry titles, content or tags ([ADR 0011](0011-restricted-event-access-and-retention.md)). Mention events belong to OG-234. This fixes the board's duplicate `note-created-v1` and adds the missing removal: one event for create, one for update and one for removal.

We chose this because consumers need identity, place and state, not text. Rejected alternative: carrying content in `note-updated-v1`, which spreads personal text to every consumer.

### 7. Moving between personal and family copies the note

A move between a personal and a family owner follows [ADR 0037](0037-cross-owner-move-copy-and-removal.md), not an owner UPDATE, because the owner is part of the keys. The target gets a new note with a new id and version 1; the source is hard-removed in the same transaction; the module publishes one `note-removed-v1` and one `note-created-v1` for each moved note. The response carries `crossOwnerNotice: true`. A folder move copies its subtree, publishing one pair per note in it, within an entry limit constant (`CROSS_OWNER_MOVE_MAX_ENTRIES`) that counts folders and notes together; above it the move is refused with 409 `INVALID_MOVE`. A target that the caller cannot see is 404, checked first.

Mentions and tags are not copied. They are re-derived on the next save against the new audience, and no mention notification is sent by a move. A move inside one owner keeps the row and the mentions.

We chose this because it keeps the two histories and audiences apart and gives each change one event. Rejected alternatives: changing the owner in place, which the keys do not allow and which silently changes the readers; copying mentions, which could notify people about a note that they were never meant to see.

## Consequences

- Easier: notes follow the access, trash and event patterns of files and calendar, so the implementers reuse tested code. Consumers get one created, one updated and one removed event.
- Harder: tags are derived, so a save that parses text costs work in proportion to the content, and a move loses mentions until the next save. A removed family member may keep access for the bounded delay of the membership projection ([ADR 0021](0021-family-membership.md)).
- The limits (200000 characters, 200 characters of title, depth 5, 30 days) are constants or settings, so a change to them needs a new ADR, not a migration, except that lowering the content limit would conflict with stored rows.
- Follow-up: OG-227 writes the contracts and OpenAPI, OG-228 the schema and RLS, OG-234 the mentions. The module follows [modules.md](../../.claude/rules/modules.md).
- Reversing a decision here means a new ADR. Released event versions stay valid.

Links: [ADR 0009](0009-table-ownership-scopes.md), [ADR 0013](0013-projections-for-other-modules-only.md), [ADR 0021](0021-family-membership.md), [ADR 0022](0022-active-family-per-session.md), [ADR 0028](0028-calendar-event-time-and-versions.md), [ADR 0029](0029-event-guest-access.md), [ADR 0031](0031-cross-entity-links.md), [ADR 0034](0034-files-access-model-trash-and-versions.md), [ADR 0037](0037-cross-owner-move-copy-and-removal.md), [ADR 0041](0041-files-trash-purge-worker.md), [ADR 0049](0049-files-as-linkable-entities.md).
