# 0054. Note sharing: recipients, levels, who can share, lifecycle, access model and events

- **Status:** Accepted

## Context

A note belongs to one user or one family ([ADR 0053](0053-notes-module.md)). A personal note is private to its owner and a family note is open to every member of the family. Sometimes a person wants to give one note to one other person, for example a shopping plan to a neighbor or a draft to a friend, without moving it to a family and without opening it to anyone else.

The designs for notes have a "Shared with me" section in the Stitch project, where shared notes are grouped by the person who shared them. The architecture handoff for the board has an "Access model" section that lists `view`, `edit` and `manage` and says that a resource has an owner and a list of grants. [ADR 0053](0053-notes-module.md) fixes the notes data model, trash, versions, events and moves, and explicitly leaves per-note sharing to this ADR. The closest precedent is the calendar guest, an extra read-only access row on one resource ([ADR 0029](0029-event-guest-access.md)). Display names are shown only to people who share a family ([ADR 0023](0023-display-names-visible-to-family-members.md)). The rules for module data, projections and membership are in [ADR 0009](0009-table-ownership-scopes.md), [ADR 0013](0013-projections-for-other-modules-only.md), [ADR 0021](0021-family-membership.md) and [ADR 0034](0034-files-access-model-trash-and-versions.md). Notices are built from domain facts by the notifications module ([ADR 0026](0026-notifications-map-domain-facts.md)). A move between owners is a copy ([ADR 0037](0037-cross-owner-move-copy-and-removal.md)). Notes become linkable in [OG-225](https://linear.app/offgridos/issue/OG-225), with the pattern of [ADR 0031](0031-cross-entity-links.md).

The access-control package already expresses a share: a user is an access group of kind `user`, an `AccessGrant` is a group plus an `AccessType` (`view`, `edit` or `manage`), and `can`, `highestAccess` and `grantedAccesses` work on a `Resource` made of an owner and grants. The contracts, schema, API and access-control issues depend on one set of rules, so this ADR fixes them before they are written: [OG-227](https://linear.app/offgridos/issue/OG-227) (contracts, OpenAPI, api-client), [OG-228](https://linear.app/offgridos/issue/OG-228) (schema, migrations, RLS), [OG-226](https://linear.app/offgridos/issue/OG-226) (scenarios), [OG-237](https://linear.app/offgridos/issue/OG-237) (share API), [OG-238](https://linear.app/offgridos/issue/OG-238) (access-control changes) and [OG-250](https://linear.app/offgridos/issue/OG-250) (share dialog and "Shared with me" UI).

This ADR does not decide notes as a linkable type (OG-225), mentions ([OG-234](https://linear.app/offgridos/issue/OG-234)), sharing with a whole family or a public link, realtime co-editing, or any code, contract, migration or UI.

## Decision

### 1. A note is shared with one active user at a time

A note can be shared with any active user account on the same server, one user per share. It cannot be shared with a family or with a link. The owner is refused as a target, and so is every member of the owner family for a family note, because they already have access.

The picker needs names, so the notes module keeps a read-only projection `notes.user_directory` (`user_id`, `display_name`, `source_version`), fed by `user-created-v1` and `user-profile-updated-v1` ([ADR 0013](0013-projections-for-other-modules-only.md)), plus an `active` state. It has no user write path and holds no email. Identity publishes `user-disabled-v1` and `user-deleted-v1` under [ADR 0016](0016-local-authentication-model.md), but they are not in `packages/contracts` yet. Once they exist, a disabled user is marked inactive and is refused as a target, and a deleted user's row is removed together with the shares that name them. Until then the directory cannot tell active from disabled accounts; this is a known gap. A target that is unknown, is the caller, is the owner or is already a member is refused with one fixed `400 VALIDATION_FAILED` message, the existing code of [ADR 0029](0029-event-guest-access.md), so the response does not reveal why a target is refused. This also protects the id-based API path, where a caller could probe arbitrary ids. A share request is validated with zod at the boundary: `sharedWithUserId` is a uuid and `accessType` is `view` or `edit`.

We chose this because a household server is one trust domain, and the "Shared with me" design groups notes by the person who shared them, which implies people beyond the family. The cost is that every user can list the display names of all accounts in the picker; names only, no emails. This is a deliberate widening of [ADR 0023](0023-display-names-visible-to-family-members.md), which shows names only to people who share a family. It amends 0023 for the notes picker and does not supersede it. The scope of OG-228 or OG-237 (whichever adds the directory) must update `docs/privacy.md` and, if it lists name visibility, `.claude/rules/security-privacy.md` in the same change. Rejected alternatives: family members only, which is simpler and follows the calendar guest rule but can never reach a person who shares no family (kept as the fallback if the exposure is judged too high); a whole family as target, which is a different audience rule and not in this milestone; a public link, which is outside the local-first access model.

### 2. Two permission levels: view and edit

A share has the level `view` or `edit`, the existing `AccessType` values. `manage` is the owner's level and is never grantable.

- View: read title, content, color and tags.
- Edit: view, and save title, content and color with `expectedVersion`; a stale save is 409 `VERSION_CONFLICT` ([ADR 0053](0053-notes-module.md) section 5).
- Neither level can trash, restore, permanently delete, move, pin, archive, change the folder, or share. Pin, archive and folder are the owner's own organization, so they are not part of the sharee's view of the note. The sharee sees the note only under "Shared with me".

We chose this because of least privilege: an editor must not be able to destroy the note for its owner. Rejected alternatives: an edit level that includes trash, which allows data loss; a third "comment" level, because there are no comments in this milestone.

### 3. Who can share and who can change a share

- A personal note: its owner only.
- A family note: any member of the family, because every member can already write a family note ([ADR 0053](0053-notes-module.md) section 1).
- A sharee, even with `edit`, cannot share the note again.
- A share can be changed or removed by the person who made it, by the owner of a personal note, and by a family admin for a family note. A sharee can always remove their own share ("leave").

We chose this because it matches the family model, in which all members have equal write access, and keeps the rule simple. It needs no `created_by_user_id` column on the note. The trade-off is recorded in the Consequences: any family member can expose any family note to people outside the family, and the family cannot prevent it. Rejected alternatives: admins and the creator only, which needs `created_by_user_id` and blocks ordinary members; the owner and editors, because editors could grow the audience.

### 4. Lifecycle of a share

- Trash: shares stay and the note is hidden from sharees while `deleted_at` is set. Restore: sharees see it again. No new events are needed; the trash and restore `note-updated-v1` of [ADR 0053](0053-notes-module.md) section 4 apply.
- Permanent delete and the 30-day purge: the shares are deleted in the same transaction as the note. Consumers learn from `note-removed-v1`; there is no per-share removal event on cascade.
- Move between a personal and a family owner ([ADR 0037](0037-cross-owner-move-copy-and-removal.md)): shares are not copied. The source removal ends them, each sharee loses access, and `note-removed-v1` informs consumers. The owner shares the new note again. This is the same reasoning as for mentions in [ADR 0053](0053-notes-module.md) section 7: a changed audience must be a new decision. A move inside one owner, such as a folder change, keeps the shares.
- A sharer leaves a family or is removed: shares that this person made on family notes are deleted, because their authority came from membership. The notes module does this on `family-member-removed-v1`, as a `family-member-removed-v1` consumer, with the same `halt` policy and bounded projection delay as in [ADR 0053](0053-notes-module.md) section 1, and publishes `note-share-removed-v1` for each share with the reason `sharer-left`. A personal owner leaving a family changes nothing for personal notes.
- A family is removed: the shares go with its notes. No family-removed event or handling is defined yet ([ADR 0021](0021-family-membership.md) is still proposed and only has member removal), so OG-228 defines this together with the removal of the family's notes.
- A sharee's account is disabled or deleted: the share is inert, because there is no session. When `user-deleted-v1` exists in contracts, the notes module deletes the shares naming that user and publishes `note-share-removed-v1` with the reason `left`; until then the row stays, a known gap (see Consequences).

We chose this because shares end exactly when the reason for them ends, and a changed audience never happens silently. Rejected alternatives: copying shares on a move, which would give a new note to people who were never asked about it; deleting shares on trash, which would lose the audience on an undo.

### 5. A share is a grant in the access model

One table `notes.note_share` holds the shares: `note_id`, `shared_with_user_id`, `access_type` (`view` or `edit`), `shared_by_user_id`, the owner columns copied from the note, `version` and timestamps. Its scope is `family-or-user` like the note ([ADR 0009](0009-table-ownership-scopes.md)), and a note has at most one share per user.

Row-level security:

- The owner, or a family member, can read the shares of their notes; what each may change is checked by the use case under section 3.
- The sharee has SELECT on their own share row, and SELECT on the note while a share row names them and the note is not trashed. The sharee has UPDATE on `notes.note` only with an `edit` share. Column grants are per role, not per user, so they cannot express this. The restriction is a policy `WITH CHECK` (or a trigger) that compares old and new rows for a non-owner: `version` may only rise by 1, and `deleted_at`, `pinned`, `archived`, `folder_id`, the owner columns and every other column must stay equal, so only `title`, `content` and `color` change. The sharee has no INSERT or DELETE on the note. `note_tag` is re-derived from the content in the save transaction ([ADR 0053](0053-notes-module.md) section 3), so a sharee's save must be allowed to replace the tag rows of that note, limited to the same note and owner. `note_mention` follows [OG-234](https://linear.app/offgridos/issue/OG-234); this ADR gives sharees no direct access to it.
- The insert check on `note_share` uses one `SECURITY DEFINER` function, as in [ADR 0029](0029-event-guest-access.md), so that a user cannot write a share row for themself and so that the note and share policies do not read each other recursively. **This amends [ADR 0053](0053-notes-module.md) section 1**, which says that writes never use `SECURITY DEFINER` functions: for this one function, and for no other, a write policy may call one. The function must: be owned by `offgrid_migrator` ([ADR 0036](0036-migrator-owns-database-objects.md)); pin `search_path` (for example `SET search_path = notes, pg_temp`); be `STABLE` and read-only; take only ids and return a boolean; have `EXECUTE` revoked from `PUBLIC` and granted to the module role only; and be tested to expose no row data, whatever ids are passed. The SELECT policies of `note` and `note_share` must also avoid reading each other recursively; OG-228 decides whether they use the same kind of function or a different structure, and any further `SECURITY DEFINER` function needs a new ADR. Policies for the owner and the family are not widened.

A note that the caller cannot see is 404. A sharee who tries a forbidden action on a note they can see gets 403 `FORBIDDEN` (as the guests of [ADR 0029](0029-event-guest-access.md)).

Changes in `packages/access-control`, implemented by OG-238:

- No new `AccessType`. A share is an `AccessGrant` with a `user` group, so `can`, `highestAccess` and `grantedAccesses` work unchanged.
- A constant `GRANTABLE_ACCESS = ["view", "edit"]` and a function `isGrantable(access)`, so a share can never carry `manage`.
- A helper that builds a note `Resource` from the owner and the share rows, in `build-resource.ts` or a sibling file.
- `visibleTo` stays owner-group only. Shared notes are listed by a separate share query ("Shared with me"), so a shared note never appears in the owner's own lists.
- Tests for `view`, `edit`, `manage` not grantable, and a user without a grant.

The use cases call `can`; RLS is the second wall. Access control is never feature-gated.

We chose this because it reuses the access model that already exists and adds one table, not a second permission system. Rejected alternatives: a per-note ACL JSON column, which RLS cannot index; a new `share` access type, which would duplicate `view` and `edit`.

### 6. Two events carry share changes

The notes module publishes two new events, each with `sourceVersion` ([ADR 0028](0028-calendar-event-time-and-versions.md)). OG-227 fixes the exact schemas in `packages/contracts`; these are the target payloads.

- `note-share-added-v1`: `noteId`, the owner (`ownerUserId` or `ownerFamilyId`), `sharedWithUserId`, `sharedByUserId`, `accessType`, `sourceVersion`. A level change publishes it again with the new `accessType` and a higher `sourceVersion`; its idempotency key is `(noteId, sharedWithUserId, sourceVersion)`.
- `note-share-removed-v1`: `noteId`, the owner, `sharedWithUserId`, `removedByUserId`, `reason` (`removed`, `left` or `sharer-left`), `sourceVersion`. `removedByUserId` is the person who removed the share (the sharer, the owner or a family admin); it is the sharee for `left` and null for `sharer-left`, which the system causes. `removed` covers every removal by a person other than the sharee, so the sharer, the owner and an admin share one reason.

The share `sourceVersion` must keep rising after a share is deleted and added again for the same pair. It is therefore taken from a counter that survives deletion, for example a tombstone row kept per `(noteId, sharedWithUserId)` or a per-note counter, so a late `note-share-added-v1` from before a removal cannot overwrite a newer removal. OG-228 chooses the structure; the tombstone is dropped with the note.

No event carries the title, content or tags ([ADR 0053](0053-notes-module.md) section 6), and logs never carry them. Consumers:

- Notifications maps `note-share-added-v1` to a "note shared with you" notice for `sharedWithUserId`. The inbox id is the event id, the text uses the sharer's name from its own projection, and the notice never contains the note title ([ADR 0026](0026-notifications-map-domain-facts.md)). `note-share-removed-v1` makes no notice. A removal reaches an open web client as an ephemeral signal on the notifications stream, not as a notice ([ADR 0060](0060-ephemeral-live-signals-on-the-notifications-stream.md)).
- Relations will use both events to keep a guest-style projection for note links once notes are linkable (OG-225, pattern of [ADR 0031](0031-cross-entity-links.md)). Until then it ignores them.
- Cascade deletes (permanent delete, purge, move) publish no share events; consumers drop their shares on `note-removed-v1`.

We chose separate events because a share change does not change the note: it must not bump the note `version` or cause a 409 for an editor, and `note-updated-v1` goes to every consumer while a share fact concerns one recipient. Rejected alternative: share data inside `note-updated-v1`, which spreads audience data to every consumer and mixes two versions.

A mention of a person who has no access does not grant access. How mentions and shares interact is decided in OG-234, not here.

## Consequences

- Easier: sharing reuses `can` and the grant model, adds one table and two narrow events, and follows the trash, version and event patterns of [ADR 0053](0053-notes-module.md). Notifications and relations get one fact per change.
- Harder: the new `notes.user_directory` projection shows the display names of all accounts to every user in the picker, so it is a privacy exposure that `docs/privacy.md` must state; that update is in the scope of the issue that adds the directory (section 1). The `SECURITY DEFINER` function needs a careful review and amends [ADR 0053](0053-notes-module.md) section 1. RLS needs tests for the sharee. A sharer who leaves a family keeps their shares for the bounded delay of the membership projection ([ADR 0021](0021-family-membership.md)).
- Trade-off of section 3: any family member can expose any family note to people outside the family, and the family cannot prevent it. A family admin can only remove shares afterwards. Stricter rules (admins and creator only) need a new ADR and a `created_by_user_id` column.
- Known gaps: `user-disabled-v1` and `user-deleted-v1` are not in contracts yet, so disabled accounts are not excluded as targets and the shares of a deleted account stay as inert rows until they exist; the family removal handling is not defined; there is no comment level; there is no sharing of whole folders.
- Tests that the implementing issues must write: RLS isolation for sharee `view` and `edit` (including no write for `view`, no DELETE, no access to other notes), `manage` not grantable, trash hides a shared note and restore shows it, a move drops shares, sharer-leaves cleanup, the fixed 400 message for refused targets, and event idempotency and `sourceVersion` ordering.
- Follow-up: OG-226 writes the scenarios, OG-227 the contracts, OG-228 the schema and RLS, OG-237 the share API, OG-238 the access-control changes, OG-250 the UI, OG-225 the link integration and OG-234 the mentions.
- Reversing a decision here means a new ADR. Released event versions stay valid.

Links: [ADR 0009](0009-table-ownership-scopes.md), [ADR 0013](0013-projections-for-other-modules-only.md), [ADR 0016](0016-local-authentication-model.md), [ADR 0021](0021-family-membership.md), [ADR 0023](0023-display-names-visible-to-family-members.md), [ADR 0026](0026-notifications-map-domain-facts.md), [ADR 0028](0028-calendar-event-time-and-versions.md), [ADR 0029](0029-event-guest-access.md), [ADR 0031](0031-cross-entity-links.md), [ADR 0034](0034-files-access-model-trash-and-versions.md), [ADR 0036](0036-migrator-owns-database-objects.md), [ADR 0037](0037-cross-owner-move-copy-and-removal.md), [ADR 0053](0053-notes-module.md).
