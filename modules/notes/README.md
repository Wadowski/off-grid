# @offgrid/notes

Purpose: notes and their sharing. A note has a title, markdown content and a color, belongs to one user or one family, and can be shared with one person at a time ([ADR 0053](../../docs/adr/0053-notes-module.md), [ADR 0054](../../docs/adr/0054-note-sharing.md)).
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: module team (notes)

This is the scaffold: the schema, the migrations, row-level security (RLS), the module descriptor and the two projections. The notes, folders, shares, trash, tags and mentions APIs come with later issues (OG-229 to OG-237), and so do the event publishers.

## Layout

Under `modules/notes/src/`, the standard layout of [modules/README.md](../README.md) applies.

- `domain/`, `application/`, `infrastructure/`, `http/` and `workers/`: empty (`.gitkeep`) until the feature issues fill them.
- `events/`: the subscribers in `family-membership/` and `user-directory/`.
- `index.ts`: the only public entry point. `create-notes-module.ts` wires the module, and `types.ts` holds its shared types.
- Tests sit beside the file they test. The helpers for integration tests (a test database and a family membership reader) are in `modules/notes/test/`.

## Public API

- `createNotesModule()`: returns the module descriptor (`name: "notes"` and `registerSubscribers`). It has no routes and no workers yet. The server registers it in `apps/main-server/src/module-wiring/modules-for.ts`.

Other modules use notes only through events and `packages/contracts`, never through this package's functions.

## Schema and role

- Schema `notes`, runtime role `offgrid_app`, as for every module ([ADR 0009](../../docs/adr/0009-table-ownership-scopes.md), [ADR 0017](../../docs/adr/0017-shared-database-roles-and-prisma-migrate.md)). The module touches no other schema. All SQL is in migrations; module code goes through the Prisma client.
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
- Sharee policies: a person with a share reads their own share row and can delete it (leave). They read a note that has a share naming them while the note is not trashed, and its tags. With an `edit` share they can update the note and replace its tags (insert and delete on `note_tag`, with the owner columns of the note). They have no INSERT or DELETE on `note` and no access to `note_mention`.
- Column guard: the trigger `note_guard_update` on `note` lets the owner and the family through. For a person who holds a share, it refuses any update that changes anything but `title`, `content`, `color` and `updated_at`, or that does not raise `version` by exactly 1. Column grants are per role, so the policy cannot express this.
- The two SELECT policy chains never read each other: `note` reads `note_share`, and `note_share` policies read only their own row and the membership projection, so there is no recursion.
- `SECURITY DEFINER`: `notes.can_insert_note_share(p_note_id, p_shared_with_user_id)` is the only definer function of the module. Reason: the write check of a share must read the note, and the note policies read `note_share`, so the check cannot be a plain policy subquery without recursion, and a sharee must not be able to write a share. It is owned by `offgrid_migrator`, has `search_path = notes, pg_temp`, is `STABLE`, takes two ids and returns a boolean, and `EXECUTE` is revoked from `PUBLIC` and granted to `offgrid_app`. It returns true only when the caller owns the personal note, or is a member of the family that owns the note and the target is not already a member, and the target is not the caller. Tests pass arbitrary ids and check that nothing but a boolean comes back. The use case that creates a share (OG-237) must also refuse a target that is unknown or is the owner, with the fixed 400 message.

## User directory

Migration `20261215000200_notes_user_directory` (model `NotesUserDirectory`): `notes.user_directory` holds `user_id`, `display_name`, `active` and `source_version`, and no email. Scope `user`: a row is written only with its own person in context, which is what the subscribers do. Any signed-in user can read all rows, so the share picker can list people ([ADR 0054](../../docs/adr/0054-note-sharing.md) section 1, which amends [ADR 0023](../../docs/adr/0023-display-names-visible-to-family-members.md)). `docs/privacy.md` states this. The picker API is OG-237. `active` is always true until `user-disabled-v1` and `user-deleted-v1` exist in contracts; that is a known gap.

## Events consumed

- `notes-family-membership` (runs as `notes`, halts on failure): `family-member-added-v1` and `family-member-removed-v1` feed `notes.family_membership` through `@offgrid/family-projection`, as the files module does. A duplicate or stale event is ignored, a gap on an existing row halts the subscriber, and a first event that is not version 1 stores `is_member = false`. Accepted lag: a removed member keeps access until the removal event is applied (ADR 0021).
- `notes-user-directory-from-user-created` and `notes-user-directory-from-user-profile-updated` (run as `notes`, halt on failure): feed `notes.user_directory`. Each opens `context.db.$transaction`, sets the user context, and checks `source_version`. A repeated or older event is ignored. A gap throws, so the subscriber halts until the earlier change has been applied.

The module publishes no events yet. The contracts for `note-created-v1`, `note-updated-v1`, `note-removed-v1`, `note-share-added-v1` and `note-share-removed-v1` exist in `packages/contracts`; the publishers come with the feature issues.

## Tests

- `packages/db/src/notes-init.integration.test.ts`, `notes-sharing.integration.test.ts` and `notes-user-directory.integration.test.ts` apply the migrations to a real Postgres and test the constraints, the ownership scopes, RLS isolation, the family member rules, the sharee view and edit rules, the definer function and the share counter. `isolation.integration.test.ts` checks that the notes tables return nothing without a user or family in context or across owners.
- `modules/notes/src/` holds the subscriber integration tests, the color and limit test against the contracts, and the descriptor test.
- The rule that this module reads no other module's data is checked by `pnpm check:boundaries`.
