# @offgrid/lists

Purpose: personal and family lists of items. A list has a title and a type (general or shopping). Items are built, mentions come in a later issue, and a list is a link end ([ADR 0071](../../docs/adr/0071-lists-as-linkable-entities.md)). Sharing is built ([ADR 0066](../../docs/adr/0066-lists-module-data-model.md), [ADR 0068](../../docs/adr/0068-lists-sharing-security-definer.md)).
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: module team (lists)

## What it does

- Create a personal or family list, get one, list with a filter on scope, type and archived, sort by updated or created, cursor pages and a total.
- Change the title or archived flag with `expectedVersion`. A stale version returns 409 `VERSION_CONFLICT` with the current version.
- Trash a list (`DELETE /lists/:id`) and restore it (`POST /lists/:id/restore`).
- Purge: a daily worker permanently deletes lists trashed longer than `OFFGRID_LISTS_TRASH_RETENTION_DAYS` (default 30, range 1 to 3650). Each purged list publishes `list-removed-v1`.
- Publish `list-created-v1`, `list-updated-v1` and `list-removed-v1` through the outbox. The created and updated events carry the list title, which the relations module needs for links ([ADR 0071](../../docs/adr/0071-lists-as-linkable-entities.md)). Item events carry no text.
- Share a list with one active person as `view` or `edit` (`POST`, `PATCH` and `DELETE /lists/:id/shares/:sharedWithUserId`, `GET /lists/:id/shares`). One share per (list, person). A share cannot go to a family or a link, and cannot carry manage. A share publishes `list-share-added-v1` when it is made or its access changes, and `list-share-removed-v1` when it is removed, left, or deleted because the sharer left the family, in the same transaction ([ADR 0071](../../docs/adr/0071-lists-as-linkable-entities.md)). `lists.list_access.version` comes from `lists.list_share_counter` through a trigger and survives a removal, so a share added again takes the next version. The events carry no title and no names.
- Create a calendar event from a shopping list (`POST /lists/:id/calendar-event`). The body names a calendar and the event fields; without a title the event takes the list title. The event is created through the calendar API and linked through the links API, with the injected ports of [ADR 0073](../../docs/adr/0073-list-calendar-event-orchestration.md). The link waits up to about 5 seconds for the event to reach the relations projection. If the link fails, the event is removed (up to 3 attempts). Answers 201 with `{ event, link }`, 404 for a list or calendar the caller cannot see, 403 for a view sharee, 422 for a general list, and 502 `LIST_EVENT_LINK_FAILED` when the link failed. In the web app, a shopping list offers this action on desktop and phone to anyone who may edit it, opens the calendar event form with the list title and the list's default calendar, and shows the linked events read-only in the event card. The list also has a "Linked items" section (a Links tab on a phone) that shows all its linked notes, files and events, where anyone who may edit the list can link and remove them.
- `GET /lists?q=&sort=updated|created|title&direction=&scope=&familyId=&listType=&archived=&trashed=&cursor=&limit=` pages the lists the caller can manage. `q` matches the title only (case ignored) and is never logged. `familyId` is honoured only for a family the caller belongs to, otherwise the page is empty. `trashed=true` lists the trashed lists instead. Each item adds `itemCount` and `checkedCount` (live items only; checked means a done status) and `sharedWithCount`. Title sort uses the database collation; ties break by list id. `GET /lists/counts` returns the counts for the collections rail in one call: `all`, `general`, `shopping`, `personal`, per family and `trash`.

> - `GET /lists/search?q=&limit=` searches the list titles and item texts the caller can see (ADR 0058). It skips archived and trashed lists and items, matches item text on the normalized text (case and accents ignored), and returns list hits first, then item hits. The query text is never logged.

- `GET /lists/:id/items` returns the live items of a live list the caller can see, as `{ items }`. Open items come first in `position` order, then the checked items (ADR 0078). It has no paging. A trashed list or an item in the trash is not returned, and a list the caller cannot see answers 404.
- `GET /lists/:id/mentionables` returns the display names of the people who can see a live list, without the caller, as `{ users }`, for the mention picker. It needs edit access: a view sharee is refused, and a list the caller cannot see answers 404 ([ADR 0083](../../docs/adr/0083-list-mentionables-endpoint.md)).
- `GET /lists/shared-with-me` returns the live lists shared with the caller, grouped by the sharer, and `GET /lists/share-targets` pages the display names of active accounts for the picker (names only, no email).

## In the web app

On desktop and phone a person creates a personal or family list (general or shopping) and renames a list. The owner of a list, or a member of its family, also shares it with one person for viewing or editing, and moves it to the trash after a confirmation. A list is restored from the Trash view. A person who can only view a list sees "View only" and cannot check, add, assign, share or delete. On a family list, every family member and share recipient can be chosen as assignee. The web app lets a person manage a personal list they own, or a list of a family they belong to, even when it is also shared with them; the server enforces the access rules below.

The journeys are covered in `e2e/features/lists/`, including `list-journeys.feature` and `list-controls-screens.feature`.

## Layout

Under `src/`, the standard layout of [modules/README.md](../README.md) applies.

- `domain/`: pure functions for the owner of a new list and the list cursor.
- `application/`: the use cases, each taking the database as its first parameter. `application/errors/` holds `VersionConflictError`. `purge-expired-trashed-lists.ts` is the purge.
- `infrastructure/lists/`: the Prisma queries and the mapping from rows to records.
- `events/`: the publishers, the payload mappers and the family membership projection subscriber.
- `application/access/`: loads the caller's access to a list (family membership, own share, owner) through the domain resolver.
- `application/shares/`: the share use cases and the shared-with-me list. `http/shares/`: one route per file for the share routes.
- `http/lists/`: one route per file, and the mappers to the contract schemas.
- `application/search-lists.ts` and `infrastructure/search/`: the search use case and its Prisma queries. `domain/search/`: the hit mappers.
- `workers/trash-purge/`: the daily purge worker.
- `application/calendar-event/`: the shopping list calendar event. It checks the list, creates the event, links it with a bounded wait and removes the event when the link fails. `http/calendar-event/`: the one route and its error mapping.

## Access

Row-level security is the second wall. A personal list is visible to its owner only. A family list is visible to the members of its family, through the `lists.family_membership` projection fed by family events. A list is also visible to a sharee while it is live (`list_sharee_read`). A sharee with `edit` may update it, and the guard trigger `lists.guard_list_update` lets them change only the title and the version. The purge runs in a transaction that sets `app.lists_trash_purge`, and the purge policies only allow it on trashed rows.

The first wall is `packages/access-control`. `resolveListAccess` gives the owner of a personal list and the members of its family `manage`, a sharee the access of the share (`view` or `edit`), and everyone else nothing (not found). Reads need `view`, the title needs `edit`, and archive, trash, restore and share need `manage`. A `view` or `edit` sharee who tries a forbidden action gets 403 `FORBIDDEN`. On items, adding, checking and changing need `edit`, and trashing and restoring an item need `manage`. For item changes, a family list whose family is the active family of the request counts as `manage`, because the server has already verified that membership and the projection may not have arrived yet. A share can be changed or removed by its sharer, by the owner of a personal list, or by a family admin of a family list (`lists.family_member_role`); a sharee can always remove their own share.

An item's assignee must be able to see the list: the owner of a personal list, a member of the family of a family list, or a person the list is shared with (ADR 0066 section 3). Removing a share does not clear the assignments of that person yet.

Migration `20261224000000_lists_item_sharee_read` (from OG-272) adds `item_sharee_read`, so a sharee can read the items of a shared list (same test as `list_sharee_read`).

Migration `20270102000000_lists_item_sharee_edit` lets an `edit` sharee add and change the live items of the shared list (`item_sharee_insert`, `item_sharee_edit`) and write their mentions. The guard trigger `lists.guard_item_update` limits a sharee to the text, status, assignee and version, so a sharee cannot trash, restore or move an item.

Migrations `20261223000000_lists_family_member_role`, `20261223000100_lists_sharing` and `20261223000200_lists_user_directory` add the tables and the policies. `lists.can_insert_list_share(list_id, target)` is the only `SECURITY DEFINER` function of the module (ADR 0068). It is owned by `offgrid_migrator`, has `search_path = lists, pg_temp`, is `STABLE`, takes two ids and returns a boolean, and is granted to `offgrid_app` alone. It returns true only for the owner of a personal list or a member of the family that owns a family list, when the target is neither the caller nor a member of that family. The insert policy on `lists.list_access` calls it. `lists.user_directory` is a read-only copy of display names, fed by `user-created-v1` and `user-profile-updated-v1`, for the share picker. When a member leaves a family, `lists-sharer-left-family` deletes the shares that person made on that family's lists, in a context that only allows family rows.

## Mentions

A title or item text names a person as `@Display Name` (ADR 0057 rules, shared with notes through `@offgrid/mentions`). The audience is the owner of a personal list, the members of a family list, and every person with a share, minus the author. A name outside the audience stores nothing and is not an error, so the save succeeds and the response does not say whether the person exists (ADR 0066 section 4). Saving a title or item text replaces that row's mentions in the same transaction: `lists.list_mention` and `lists.item_mention` keep unchanged names, delete removed ones and add new ones. Each newly mentioned person gets one `list-mention-added-v1` event, in the same transaction, with the list id, the item id (null for a title), the ids and the author's display name, and no title or text. At most 50 mentions are stored per title and per item text. Trash, restore, archive, check and assignee changes do not run the sync. Purge removes the rows by cascade. Mention rows stay when a person later loses access, until the text is edited (as notes). The audience reads use the policies on `lists.family_membership` and `lists.list_access`, gated by `app.lists_mentions`, which is set only by the sync and the mentionables read after they passed their access check. Migration `20261227000000_lists_mentions` adds the two tables and their policies.

## Not built yet

- Notices for shares (see ADR 0068). Mentions in list titles and item text are stored and notified (OG-283, ADR 0066 section 4), and the web app offers the picker and shows chips.
- Recurring events, guests and linking items from the calendar event flow. A failed removal after a failed link leaves the event in the calendar (ADR 0073).
- Archiving and permanently deleting a list, and reordering items, have no web controls.
- Two scenarios in `e2e/features/lists/list-search.feature` stay `@wip`.
