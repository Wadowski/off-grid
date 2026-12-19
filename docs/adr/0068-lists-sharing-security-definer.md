# 0068. Lists sharing: one SECURITY DEFINER insert check and the lists share picker

- **Status:** Accepted
- **Amends:** [ADR 0066](0066-lists-module-data-model.md) section 1 (writes never use `SECURITY DEFINER`) and section 5 (sharing follows 0054), and [ADR 0054](0054-note-sharing.md) section 1 (the display-name exception for the notes picker)

## Context

[ADR 0066](0066-lists-module-data-model.md) sets the list sharing rules: a list is shared with one active user at a time as `view` or `edit`, and sharing follows [ADR 0054](0054-note-sharing.md). It also says that writes never use `SECURITY DEFINER` functions.

Two things in the notes design do not carry over unchanged:

- The insert check on a share. A row in `lists.list_access` may be inserted only by a caller who may share the list. That check needs the list's owner and family, and the sharee read policy on `lists.list` needs `lists.list_access`. If the insert check reads `lists.list` under its policies and the list policies read `lists.list_access`, the policies recurse. [ADR 0054](0054-note-sharing.md) solved this for notes with `notes.can_insert_note_share()`, and [ADR 0054](0054-note-sharing.md) says a further `SECURITY DEFINER` function needs its own decision. This ADR makes that decision for lists.
- The share picker. The lists picker lists the display names of active accounts so a person can choose who to share with, as the notes picker does. [ADR 0023](0023-display-names-visible-to-family-members.md) shows a name only to people who share a family, and [ADR 0054](0054-note-sharing.md) allowed the notes picker only.

## Decision

### 1. One SECURITY DEFINER function for the list share insert check

- `lists.can_insert_list_share(list_id uuid, target_user_id uuid)` returns a boolean. It is `SECURITY DEFINER`, owned by `offgrid_migrator`, has a pinned `search_path`, is `STABLE`, takes ids in and returns a boolean out. Its `EXECUTE` privilege is granted only to `offgrid_app`.
- It answers whether the current user may share the list with the target: the owner of a personal list, or any family member of a family list, and the target is not the owner and not a member of the owning family.
- It reads `lists.list` and `lists.family_membership`, the same as the policies would, but without the policies that read `lists.list_access`, so the policies do not recurse.
- It exposes nothing beyond the boolean. It does not return titles, owners or membership lists.
- Migrations and the database integration test prove it returns only a boolean for any ids and that a non-owner cannot insert a share for themselves.

Rejected alternatives: a denormalized owner column on `lists.list_access` only, which still leaves the sharee read policy on `lists.list` reading `lists.list_access` while the insert check reads `lists.list`, so the recursion moves to the insert; a single broad policy on `lists.list` that covers the share check, which mixes the visibility and sharing rules and is harder to test.

No other `SECURITY DEFINER` function is added by lists. The outbox functions and the existing list of functions in [ADR 0054](0054-note-sharing.md) section 1 are unchanged.

### 2. The lists share picker shows display names

- `lists.user_directory` is a read-only projection (`user_id`, `display_name`, `source_version`), fed by `user-created-v1` and `user-profile-updated-v1`, as `notes.user_directory` is. It holds no email and has no user write path.
- `GET /api/lists/share-targets` lets every signed-in user read the display names of active accounts, excluding the caller. This is the same exception as the notes picker, widened to the lists picker. It returns names only, never emails.
- ADR 0054 section 1 remains the rule for notes. This ADR adds the lists picker to the exception and does not otherwise change [ADR 0023](0023-display-names-visible-to-family-members.md).
- The same gap as in ADR 0054 applies: until `user-disabled-v1` and `user-deleted-v1` are in `packages/contracts`, the directory cannot tell active from disabled accounts.

### 3. Share events are not published

Superseded by [ADR 0070](0070-lists-as-linkable-entities.md): `list-share-added-v1` and `list-share-removed-v1` are now published.

ADR 0066 defines no share events. Shares publish no event in this milestone, so the notifications and relations modules see no share change. A later issue can add `list-share-added-v1` and `list-share-removed-v1` as a new decision.

## Consequences

- Easier: the list insert check is one tested function, and the sharee read policy stays a plain policy.
- Harder: there are now two `SECURITY DEFINER` functions for sharing in the codebase (notes and lists). Both are listed in `.claude/rules/modules.md` and in the module READMEs.
- Harder: every signed-in user can read the display names of all accounts through two pickers, not one. `docs/privacy.md` states this.
- Follow-up: OG-278 (web share dialog) uses `GET /api/lists/share-targets` and the share routes.

## Links

[ADR 0009](0009-table-ownership-scopes.md), [ADR 0013](0013-projections-for-other-modules-only.md), [ADR 0021](0021-family-membership.md), [ADR 0023](0023-display-names-visible-to-family-members.md), [ADR 0054](0054-note-sharing.md), [ADR 0066](0066-lists-module-data-model.md).
