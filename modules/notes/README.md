# @offgrid/notes

Purpose: notes and their sharing. A note has a title, markdown content and a color, belongs to one user or one family, and can be shared with one person at a time ([ADR 0053](../../docs/adr/0053-notes-module.md), [ADR 0054](../../docs/adr/0054-note-sharing.md)).
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: module team (notes)

The module holds the schema, the migrations, row-level security (RLS), the module descriptor, the two projections and the notes API: create, get, version-checked update, list with filter, sort and cursor, pin and archive, the trash (trash, restore, the trash list and permanent delete, with a daily purge of expired trashed notes), and the note folders (create, list with counts, rename, trash, restore, move) and moving a note between folders or to the other scope, and the tag list with counts per owner and folder. Folder purge, shares, to-dos, the shared-with-me list, mentions and the web UI come with later issues (OG-230 and OG-232 to OG-242).

## Layout

Under `modules/notes/src/`, the standard layout of [modules/README.md](../README.md) applies.

- `domain/notes/`: pure functions for the tags of a text, the excerpt, the access of a person to a note, the owner of a new note, and the list cursor.
- `domain/folders/`: pure functions for the folder depth limit, the ancestors, the subtree, the visibility of a folder (not trashed and no trashed ancestor), and the cycle check of a move.
- `application/notes/`: the use cases (create, get, update, list, pin and archive, trash, restore, the trash list, permanent delete, the purge of expired notes, move), each taking the database as its first parameter. `application/folders/`: create, list, rename, trash, restore and move of a folder, and the cross-owner subtree copy. `application/errors/` holds `VersionConflictError`.
- `infrastructure/notes/` and `infrastructure/folders/`: the Prisma queries and the mapping from rows to records.
- `http/notes/` and `http/folders/`: one route per file, the mappers to the contract schemas, and the outcome mapper for folder and move failures.
- `events/`: the publishers in `notes/` and `folders/`, and the subscribers in `family-membership/` and `user-directory/`.
- `workers/trash-purge/`: the daily worker that purges expired trashed notes, built on `@offgrid/background-worker`. There is no folder purge worker yet.
- `index.ts`: the only public entry point. `create-notes-module.ts` wires the module, and `types.ts` holds its shared types.
- Tests sit beside the file they test. The helpers for integration tests (a test database and a family membership reader) are in `modules/notes/test/`.

## Public API

- `createNotesModule({ trashRetentionDays })`: returns the module descriptor (`name: "notes"`, `registerRoutes`, `registerSubscribers` and `workers`). The one worker, `notes-trash-purge`, runs daily. The server registers it in `apps/main-server/src/module-wiring/modules-for.ts`.

## Routes

The acting family is read from the `x-offgrid-family-id` header, and only from the request context (ADR 0022). Every route needs a signed-in person and answers 401 `UNAUTHENTICATED` without one.

- `POST /api/notes`: create a note in the `personal` or the `family` scope. 201 with the note (version 1). A family note with no active family, or a body that does not validate, answers 400 `VALIDATION_FAILED`. A folder that is not visible with the same owner answers 404.
- `GET /api/notes`: list the notes the caller can see. Filters: `scope`, `folderId`, `tag` (repeated, all must match), `pinned`, `archived` (default false). `sort` (`updated` or `created`) and `direction`, with pinned notes first. Keyset cursor pagination (`limit` 1 to 200, default 50, `nextCursor` null on the last page), and `total` counts all matches. Trashed notes are left out. `hasOpenTodos=true` keeps the notes with open checklist items and `hasOpenTodos=false` keeps the notes with none; the counts come from the stored columns. `q` (1 to 200 characters after trimming) searches the title and content of the visible notes, and every word must match as a prefix ([ADR 0058](../../docs/adr/0058-notes-full-text-search.md)). A `q` with no letter or digit answers an empty page. While `q` is set, results are ordered by relevance, `sort` and pinned-first do not apply, the cursor is an offset cursor for the same `q` (another cursor answers 400), and `total` counts at most 500 matches.
- `GET /api/notes/tags`: the tags of the notes the caller can see, as `{ tags: [{ tag, count }] }`, most used first and then by name. Scope and family work as in the note list (no scope: personal and the active family). `folderId` counts the notes directly in that folder. Trashed and archived notes and notes only shared with the caller are not counted. An unknown or invisible folder, or a trashed one, answers 404. `scope=family` without an active family answers 400 `VALIDATION_FAILED`.
- `PUT /api/notes/:id/todos/:index`: tick (`checked: true`) or untick (`checked: false`) the `index`-th checklist item (0-based, document order) with `expectedVersion`. Only that item's marker changes. 200 with the note at version + 1 and the recomputed counts, and `note-updated-v1` is published in the same transaction. A stale version answers 409 `VERSION_CONFLICT` with `currentVersion`; an index past the last item, or a note the caller cannot see or that is trashed, answers 404; a person with view access answers 403. Setting an item to the state it already has changes nothing and answers 200.
- `GET /api/notes/:id`: 200 with the note and its content. A note the caller cannot see answers 404, never 403.
- `GET /api/notes/:id/mentionables`: the people the caller can mention in that note, sorted by display name, without the caller: `{ users: [{ userId, displayName }] }`. A note the caller cannot see answers 404, a view-only sharee 403, and no session 401. The list is the mention audience of [ADR 0057](../../docs/adr/0057-note-mentions.md) section 2, and it never carries an email address.
- `PATCH /api/notes/:id`: save `title`, `content` or `color` with `expectedVersion`. 200 with the note at version + 1. A stale version answers 409 `VERSION_CONFLICT` with `currentVersion`, and no title or text. A person with view access answers 403.
- `PUT` and `DELETE /api/notes/:id/pin`, `PUT` and `DELETE /api/notes/:id/archive`: set and clear the flag. No `expectedVersion`. Setting a flag to the value it already has changes nothing (no version change, no event). Answers 200 with the note, 403 for a person who is neither the owner nor a current member of the owning family (a view or edit sharee), and 404 for a note the caller cannot see or a trashed note.
- `POST /api/notes/:id/trash`: move a live note to the trash. The version rises by one and `note-updated-v1` is published in the same transaction. 200 with the note. Only the owner and the current members of the owning family may trash; a sharee with a live note answers 403, and a trashed note is invisible to a sharee (404).
- `GET /api/notes/trash`: the trashed notes the caller can see (their personal notes and, with the family header, the active family's). Cursor pagination with `limit` (1 to 200, default 50), newest `deletedAt` first, and `total`. A cursor that is not a trash cursor answers 400.
- `POST /api/notes/:id/restore`: clear `deleted_at` of a trashed note, raise the version and publish `note-updated-v1`. 200 with the note. A live note or an invisible note answers 404. The note keeps its `folderId`; the fallback to no folder for a trashed folder waits for OG-230.
- `DELETE /api/notes/:id`: permanently delete a trashed note. Tags, mentions, shares and the share counter go with it by cascade. `note-removed-v1` is published at the stored version + 1 in the same transaction. 204. A live note the caller can organize answers 409 `NOT_TRASHED`; a second delete, or a note the caller cannot see, answers 404; a sharee answers 403 for a live note.

Search uses the `simple` text search config: a GIN expression index `note_search_idx` on `to_tsvector('simple', title || ' ' || content)`, added by the migration `20261218000000_notes_search`. The one raw SQL query of the notes module, the ranked match in `infrastructure/notes/find-search-match-ids.ts`, is the exception recorded in ADR 0058; it binds its parameters and runs in the caller's row-level-security transaction.

A checklist item is a line that starts with an optional indent, a `-`, `*` or `+` bullet, a space and `[ ]`, `[x]` or `[X]`, outside fenced code blocks and inline code. `openTodoCount` and `totalTodoCount` count those lines; they are stored on the note and recomputed on every create, content save and toggle, in the same transaction as the write. Checklists in blockquotes, tables and numbered lists are not counted. Whenever `content` changes (create, content save and toggle), the counts must be recomputed through `countChecklistItems` from the new content in the same write; the stored counts are never edited on their own.

Tags are derived from the content on every create and save (`#tag` after whitespace or at the start, 1 to 50 of `a-z`, `0-9`, `_` and `-`, lowercased, ignored in code spans and code blocks; a `#` token that runs into a non-ASCII letter, such as `#café`, is ignored). The `note_tag` rows are replaced in the same transaction.

Other modules use notes only through events and `packages/contracts`, never through this package's functions.

## Schema and role

- Schema `notes`, runtime role `offgrid_app`, as for every module ([ADR 0009](../../docs/adr/0009-table-ownership-scopes.md), [ADR 0017](../../docs/adr/0017-shared-database-roles-and-prisma-migrate.md)). The module touches no other schema. All SQL is in migrations; module code goes through the Prisma client.
- Migration `20261217000000_notes_todo_counts`: adds `open_todo_count` and `total_todo_count` (integer, not null, default 0) to `note`, a CHECK that `0 <= open <= total`, and the partial index `note_open_todo_idx` on `updated_at` for live notes with open items. Existing rows are not backfilled: they keep 0 until their next content save, because notes are unreleased. Until then, a stored count may not match the note's content.
- Migration `20261216000200_notes_trash_purge`: two SELECT policies, `note_trash_purge_read` on `note` and `family_membership_trash_purge_read` on `family_membership`, that open only while the transaction sets `app.notes_trash_purge` (`withNotesTrashPurgeContext`). They show the trashed notes and the members of their families to the purge worker. There is no write policy keyed on the setting.
- Migration `20261215000000_notes_init` (Prisma models `NotesFolder`, `NotesNote`, `NotesNoteTag`, `NotesNoteMention`, `NotesFamilyMembership`):
  - `folder`: `parent_id`, `name` (1 to 255 characters, no `/` or `\`), `version`, timestamps and `deleted_at`. Names are unique among the live siblings of one owner, ignoring case (`folder_name_per_parent_idx`). The depth limit of 5 is application logic.
  - `note`: `folder_id`, `title` (at most 200 characters), `content` (at most 200000), `color` (one of the six palette tokens or null), `pinned`, `archived`, `version` (at least 1), timestamps and `deleted_at`. The limits equal the constants in `packages/contracts`, and a test compares the color list.
  - `note_tag`: the tags derived from the text, `^[a-z0-9_-]{1,50}$`. `note_mention`: the people mentioned in a note.
  - `family_membership`, scope `family`: a local copy of who is a member of which family, with `source_version` and `is_member`. A removal stays as a row with `is_member = false`.
  - `note`, `folder`, `note_tag` and `note_mention` have scope `family-or-user`: exactly one of `user_id` and `family_id`, enforced by a CHECK. `owner_id` is generated from them, and composite foreign keys tie each note to its folder's owner and each tag and mention to its note's owner. Deleting a note deletes its tags and mentions. A folder cannot be deleted while a note is in it, so the code moves the notes out first.
- Policies: the base scope policy lets the owner or the family in context through. The `_family_member_access` policies allow a member of the owning family, through `notes.is_family_member(family_id)`, an invoker-rights SQL helper that reads the caller's own `family_membership` row (policy `family_membership_own_rows`). A person who cannot see a row gets nothing, so the API answers 404.
- Known limit: `offgrid_app` keeps INSERT, UPDATE and DELETE on `family_membership` through the `family` scope grant, because the subscriber runs as `offgrid_app`. Only the `notes-family-membership` subscriber may write it.

## Sharing

Migration `20261215000100_notes_sharing` (models `NotesNoteShare`, `NotesNoteShareCounter`):

- `note_share`: one row per note and person, with `access_type` `view` or `edit` (`manage` is never storable), `shared_by_user_id`, the owner columns copied from the note, `version` and timestamps. Scope `family-or-user`.
- `note_share_counter`: the last `version` given to each note and person. A trigger on `note_share` raises it on every insert and on every change of `access_type`, and sets `version` from it. The counter row survives the deletion of a share and goes only with the note, so the version keeps rising after a share is removed and added again (ADR 0054 section 6).
- Sharee policies: a person with a share reads their own share row and can delete it (leave). They read a note that has a share naming them while the note is not trashed, and its tags. With an `edit` share they can update the note and replace its tags (insert and delete on `note_tag`, with the owner columns of the note). They have no INSERT or DELETE on `note`. With an `edit` share they also replace the mentions of the note (insert and delete on `note_mention`). A view sharee has no access to `note_mention`.
- Column guard: the trigger `note_guard_update` on `note` lets the owner and the family through. For a person who holds a share, it refuses any update that changes anything but `title`, `content`, `color` and `updated_at`, or that does not raise `version` by exactly 1. Column grants are per role, so the policy cannot express this.
- The two SELECT policy chains never read each other: `note` reads `note_share`, and `note_share` policies read only their own row and the membership projection, so there is no recursion.
- `SECURITY DEFINER`: `notes.can_insert_note_share(p_note_id, p_shared_with_user_id)` is the only definer function of the module. Reason: the write check of a share must read the note, and the note policies read `note_share`, so the check cannot be a plain policy subquery without recursion, and a sharee must not be able to write a share. It is owned by `offgrid_migrator`, has `search_path = notes, pg_temp`, is `STABLE`, takes two ids and returns a boolean, and `EXECUTE` is revoked from `PUBLIC` and granted to `offgrid_app`. It returns true only when the caller owns the personal note, or is a member of the family that owns the note and the target is not already a member, and the target is not the caller. Tests pass arbitrary ids and check that nothing but a boolean comes back. The use case that creates a share (OG-237) must also refuse a target that is unknown or is the owner, with the fixed 400 message.

## Mentions

Migration `20261217000000_notes_mentions` adds policies only; no table changes (ADR 0057):

- `note_mention_owner_access` lets the owner of a personal note write its mentions. Family members keep `note_mention_family_member_access`.
- `note_mention_sharee_insert`, `note_mention_sharee_delete` and `note_mention_sharee_read` mirror the tag policies for an `edit` sharee. The read policy is gated by the setting below.
- `family_membership_mention_audience_read` and `note_share_mention_audience_read` let the sync read the members of the owning family and the sharees of a note. Both apply only when the transaction setting `app.notes_mentions` is `on`, which `withNotesMentionsContext` (in `@offgrid/db`) sets only after the use case has confirmed that the caller can see the note. They do not grant access to a note.

The sync (`application/notes/sync-note-mentions.ts`) runs in the same transaction as a create, or an update with `content`. It reads the audience (owner, family members and sharees, minus the author), parses the text with `domain/notes/find-mention-candidates.ts` (plain `@Display Name`, case-insensitive, longest name first, ambiguous names ignored, code skipped), deletes the rows that left the text, inserts the new ones, and publishes `note-mention-added-v1` once for each new person. At most `MAX_NOTE_MENTIONS` (50) mentions are stored per note. A mention of a person outside the audience is ignored without a row, an event or a notice. A trash, restore or move does not run the sync.

## User directory

Migration `20261215000200_notes_user_directory` (model `NotesUserDirectory`): `notes.user_directory` holds `user_id`, `display_name`, `active` and `source_version`, and no email. Scope `user`: a row is written only with its own person in context, which is what the subscribers do. Any signed-in user can read all rows, so the share picker can list people ([ADR 0054](../../docs/adr/0054-note-sharing.md) section 1, which amends [ADR 0023](../../docs/adr/0023-display-names-visible-to-family-members.md)). `docs/privacy.md` states this. The picker API is OG-237. `active` is always true until `user-disabled-v1` and `user-deleted-v1` exist in contracts; that is a known gap.

## Events consumed

- `notes-family-membership` (runs as `notes`, halts on failure): `family-member-added-v1` and `family-member-removed-v1` feed `notes.family_membership` through `@offgrid/family-projection`, as the files module does. A duplicate or stale event is ignored, a gap on an existing row halts the subscriber, and a first event that is not version 1 stores `is_member = false`. Replaying both events rebuilds the same rows, and a second replay changes nothing (tested). Accepted lag: a removed member keeps access until the removal event is applied (ADR 0021).
- `notes-user-directory-from-user-created` and `notes-user-directory-from-user-profile-updated` (run as `notes`, halt on failure): feed `notes.user_directory`. Each opens `context.db.$transaction`, sets the user context, and checks `source_version`. A repeated or older event is ignored. A gap throws, so the subscriber halts until the earlier change has been applied.

## Events published

- `note-created-v1` on create and `note-updated-v1` on every save, pin, unpin, archive and unarchive that changes the row. Each is written in the same transaction as the change (outbox), with `sourceVersion` set to the note version. The payloads carry the identity, the owner, the folder, the title and the version, and for updates also `pinned`, `archived` and `deletedAt`. They never carry the content or the tags.
- `note-removed-v1` on permanent delete, on each note the purge worker deletes, and on a cross-owner move of a note or of a folder's notes. It carries the identity, the owner and the version (stored version + 1), and never the title or content. The source row is hard-removed in the same transaction.
- `note-folder-created-v1` on folder create, and for each copy in a cross-owner folder move. `note-folder-updated-v1` on trash, restore and parent move (with `deletedAt`). `note-folder-removed-v1` for each source folder of a cross-owner folder move. A rename publishes nothing.
- `note-mention-added-v1` for each person newly mentioned in a note save. It carries the note id, the mentioned person, the author and the author's display name, copied from the user directory at save time. It never carries the title, the content or the tags. Published in the save's transaction, so a rolled-back save publishes nothing (ADR 0057).
- `note-share-added-v1` and `note-share-removed-v1` exist in `packages/contracts`; their publishers come with OG-237.

Folder routes (all under `/api`, the acting family from the header as above):

- `GET /api/note-folders?scope=&trashed=`: the folders of a scope (`personal` or `family`; both when `scope` is omitted). A folder under a trashed ancestor is never listed as live. `noteCount` counts the live, non-archived, non-trashed notes directly in the folder (not the subtree). A family scope with no active family answers 400 `VALIDATION_FAILED`.
- `POST /api/note-folders`: create at the root or under a live, visible folder of the same owner. 201 with the folder. A parent that is missing, trashed, hidden or of another owner answers 404. Nesting deeper than five levels answers 400 `VALIDATION_FAILED` with the fixed message "Folders are nested too deep.". A sibling name that exists (ignoring case, live folders only) answers 409 `NAME_TAKEN` without echoing the name.
- `PATCH /api/note-folders/:id`: rename, same name rule. Bumps `version` and publishes no event (ADR 0056 section 1).
- `DELETE /api/note-folders/:id`: move the folder to the trash, on that row only (ADR 0053 section 4). 204. A trashed or invisible folder answers 404.
- `POST /api/note-folders/:id/restore`: clear the trash mark. A folder that is not trashed answers 409 `NOT_TRASHED`, and a name taken by a live sibling answers 409 `NAME_TAKEN`.
- `POST /api/note-folders/:id/move` with `{ scope?, parentId }`: move under another folder or to the root (`parentId` null). Within one owner it changes the parent. A move under itself or a descendant, or under a trashed folder, answers 409 `INVALID_MOVE`. A move that nests deeper than five levels answers 400 `VALIDATION_FAILED`. A move to the other scope copies the folder, its subtree and its live notes (new ids, tags derived again, shares and mentions not carried), removes the source, and answers with `crossOwnerNotice: true`. The subtree is limited to `CROSS_OWNER_MOVE_MAX_ENTRIES` (500) folders and notes together; over the limit, or with a trashed folder or note inside, the move answers 409 `INVALID_MOVE`.
- `POST /api/notes/:id/move` with `{ scope?, folderId }`: `folderId` null takes the note out of its folder. Within one owner the note keeps its id, content, mentions and shares, and its version rises by one (`note-updated-v1`). A move to the other scope copies the note to a new id at version 1 and removes the source (`note-removed-v1` and `note-created-v1`), with `crossOwnerNotice: true`. Only the owner, or a family member for a family note, can move a note; a sharee answers 403. A target folder that is not visible answers 404.

## Trash purge worker

`workers/trash-purge/` runs once after a short delay and then daily, through `createPeriodicWorker` in `packages/background-worker`. It deletes each note whose `deleted_at` is older than `OFFGRID_NOTES_TRASH_RETENTION_DAYS` (default 30, from 1 to 3650). Each note is purged as its owner (a personal note) or as one current family member (a family note), through the normal RLS path of `purgeNote`. A family with no current member is skipped and counted. One failing note does not stop the run. The worker logs counts and the error name only, one line per run: `info` when every expired note was purged, `warn` when some were skipped or failed. Folder purge is not built yet.

Who purges a family note: the purge worker has no signed-in person, so it acts as the current family member with the lowest `user_id` (`resolve-family-purge-actor.ts`, which orders the membership rows by `user_id`). The reason is that the choice is the same on every run and does not depend on row order, and the delete then passes RLS as a real member of the family. A personal note is purged as its owner (`resolve-purge-actor.ts`).

The cutoff is checked again inside the delete: `purgeNote` takes the cutoff and deletes only while `deleted_at < cutoff`. A note that was restored and trashed again after the purge read the page is therefore kept, and it is counted as skipped.

The client for these routes is `createNotesClient` in `packages/api-client`.

## Tests

- `packages/db/src/notes-init.integration.test.ts`, `notes-sharing.integration.test.ts` and `notes-user-directory.integration.test.ts` apply the migrations to a real Postgres and test the constraints, the ownership scopes, RLS isolation, the family member rules, the sharee view and edit rules, the definer function and the share counter. `isolation.integration.test.ts` checks that the notes tables return nothing without a user or family in context or across owners.
- `modules/notes/src/` holds the subscriber integration tests, the color and limit test against the contracts, and the descriptor test.
- `modules/notes/src/**/*.test.ts`: unit tests for the tag parser, the excerpt, the access rules, the owner rules and the cursor codec.
- `*.integration.test.ts` beside the use cases and the routes run against a real Postgres. They cover visibility for the owner, a family member, a sharee, a former member and an outsider, the version check with concurrent saves, the outbox rollback on a failed save, the list filters, the pinned-first order, pagination with equal timestamps, and every status code of each route.
- The rule that this module reads no other module's data is checked by `pnpm check:boundaries`.
