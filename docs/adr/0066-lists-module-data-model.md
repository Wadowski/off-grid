# 0066. Lists module: data model, item status, assignment, mentions, soft delete, suggestions and access

- **Status:** Accepted
- **Follows:** [ADR 0053](0053-notes-module.md) (notes ownership, trash, versions, events), [ADR 0054](0054-note-sharing.md) (sharing levels and lifecycle), [ADR 0057](0057-note-mentions.md) (mention syntax and audience), [ADR 0055](0055-notes-as-linkable-entities.md) (linkable entities)

## Context

The lists module keeps lists of items for one person or one family. A list has a title and a type. Each item is its own row, so it can be searched and suggested on its own. The owner's decisions for this milestone are:

- List types are `general` and `shopping`, with room for more types later.
- Items have a status. Checking an item sets the status to the done value of its type, and unchecking sets it back to the open value.
- Suggestions while typing an item come only from lists of the same type.
- An item can have one assignee, chosen from people who can see the list.
- People can be mentioned in list titles and item text.
- Deletion is soft, with the same retention as notes trash.
- Lists can link to notes, files and calendar events.

The schema, contracts, API, access and UI issues depend on one set of rules, so this ADR fixes them first: [OG-267](https://linear.app/offgridos/issue/OG-267) (Gherkin scenarios), [OG-268](https://linear.app/offgridos/issue/OG-268) (lists API), [OG-269](https://linear.app/offgridos/issue/OG-269) (items API), [OG-270](https://linear.app/offgridos/issue/OG-270) (access), [OG-272](https://linear.app/offgridos/issue/OG-272) (suggestions API), [OG-283](https://linear.app/offgridos/issue/OG-283) (mentions), [OG-285](https://linear.app/offgridos/issue/OG-285) (links) and the web issues, including the designs in [OG-271](https://linear.app/offgridos/issue/OG-271).

This ADR does not decide the Stitch designs, the global search source ([OG-273](https://linear.app/offgridos/issue/OG-273)) or the shopping calendar event ([OG-274](https://linear.app/offgridos/issue/OG-274)).

## Decision

### 1. Lists and items have one owner each

A list is owned by exactly one user or exactly one family, with scope `family-or-user` ([ADR 0009](0009-table-ownership-scopes.md)). The tables are:

- `lists.list`: owner columns, `title`, `list_type`, `archived`, `deleted_at`, `version`, timestamps.
- `lists.item`: `list_id`, `list_type`, `text`, `normalized_text`, `status`, `assignee_user_id`, `position`, `deleted_at`, `version`, created and updated by, timestamps. Its owner columns are copied from the list.
- `lists.list_access`: `list_id`, `user_id`, `access_type` (`view` or `edit`), one row per sharee ([section 5](#5-access-follows-note-sharing)).
- `lists.list_mention` and `lists.item_mention`: one row per mentioned person, with the same owner columns as the list.
- `lists.family_membership` and `lists.user_directory`: read-only projections, fed as in [ADR 0053](0053-notes-module.md) section 1 and [ADR 0054](0054-note-sharing.md) section 1.

A personal list is visible to its owner only. A family list is visible to every member of the family, who all read and write it, as with family notes. A list or item that the caller cannot see returns 404. RLS enforces this. Writes never use `SECURITY DEFINER` functions.

The item carries `list_type` and uses a composite foreign key `(list_id, list_type)` to `lists.list`, so an item always has the type of its list. A second composite key `(list_type, status)` references the lookup table `lists.item_status`, described in section 2.

### 2. List types and item status

- `lists.list_type` is a registry in `packages/contracts`: `general` and `shopping`. A new type is a new row in the registry and in `lists.item_status`, with a migration.
- `lists.item_status` holds one row per type and status, with the columns `list_type`, `status`, `is_done`, and `sort_order`. Each type has exactly one `is_done = true` status, enforced by a partial unique index.

| Type       | Statuses           | Done value | Open value |
| ---------- | ------------------ | ---------- | ---------- |
| `general`  | `open`, `done`     | `done`     | `open`     |
| `shopping` | `to_buy`, `bought` | `bought`   | `to_buy`   |

- `checked` is not stored. It is derived as `status` equals the done value of the type.
- Check sets the status to the done value and uncheck sets it to the open value. Both are version-checked, as in section 6.
- An invalid status for the item's type returns 422 `VALIDATION_FAILED`.

We chose a lookup table over a `CHECK` on text, because the composite key stops an item of one type from holding a status of another type, and a new type needs only data. Rejected alternatives: a single `checked` boolean, which cannot hold more than two states; a Postgres enum per type, which needs a migration to read in each type.

### 3. Assignment

- An item has at most one `assignee_user_id`, chosen from the people who can see the list (the owner, family members of a family list, or sharees).
- The server checks the assignee at each write. An assignee who cannot see the list is refused with 422.
- When an assignee loses access, the assignment is cleared in the same transaction. This applies to a removed share, a removed family member (on `family-member-removed-v1`, with the bounded delay of the projection) and a deleted account.
- Assignment does not notify. Mentions notify (section 4). This keeps a notice count tied to what a person wrote.

Rejected alternative: several assignees per item. The owner asked for one person, and a single column keeps the rule and the picker simple. More assignees can come in a later ADR.

### 4. Mentions

- A mention is plain text `@Display Name` in a list title or item text, with the rules of [ADR 0057](0057-note-mentions.md) section 1: longest name first, case-insensitive, code spans skipped and an ambiguous name ignored.
- The audience is the owner, the family members of a family list, and every sharee with a live share, minus the author.
- Plain text that does not match the audience stays text. It is not an error. This follows the note rule, which needs no token format and reveals nothing about who exists. OG-283 asks for a 422 for names outside the audience. This ADR replaces that with the note rule, because the text syntax cannot tell an intended mention from an ordinary word, so a 422 would block normal text. A structured mention input, if one is added later, would need its own decision.
- Saving a title or item text replaces that row's mentions in the same transaction. Only a person who was not mentioned before the save gets an event, published in the same transaction.
- A mention never grants access and never notifies the author.
- The event is `list-mention-added-v1` with `listId`, `itemId` (null for a title), `mentionedUserId`, `mentionedByUserId` and `mentionedByDisplayName`, the last one a snapshot as in [ADR 0057](0057-note-mentions.md) section 5. It carries no title or item text. The notifications module maps it to a `lists` category notice with the inbox id set to the event id ([ADR 0026](0026-notifications-map-domain-facts.md)).

### 5. Access follows note sharing

- A share has the level `view` or `edit` ([ADR 0054](0054-note-sharing.md) section 2), one active user at a time. A share cannot go to a link or to a whole family.
- `view` reads the list and its items. `edit` also changes the title, item text, status, check state and assignee, with `expectedVersion`.
- Neither level can trash, restore, permanently delete, archive, share or change the list type. Only the owner or a family member for a family list does these.
- Sharing follows [ADR 0054](0054-note-sharing.md) section 3. Any family member may share a family list; the owner may share a personal list.
- Shares end with the list, as in [ADR 0054](0054-note-sharing.md) section 4. Trash keeps them, and a permanent delete removes them.

`GET /api/lists/shared-with-me` returns live lists shared with the caller, grouped by the person who shared them.

### 6. Concurrent writes are checked by version

- The list and each item have an integer `version`, starting at 1, rising by 1 on every change ([ADR 0028](0028-calendar-event-time-and-versions.md)).
- Changes to the title, text, status, check state and assignee carry `expectedVersion`. A stale version returns 409 `VERSION_CONFLICT` with the current version and no text.
- Archive, trash, restore and move do not carry `expectedVersion`, but they bump `version`.
- Limits: list title at most 200 characters, item text at most 500 characters, both trimmed. The title may be empty and the client shows "Untitled". Limits are constants in `packages/contracts`.

### 7. Soft delete with the notes retention

- Trashing a list sets `deleted_at` on the list only. Its items are hidden, because readers check that the list is live, as for note folders ([ADR 0053](0053-notes-module.md) section 4). This writes one row, not one per item.
- Restoring a list clears `deleted_at`, and its items show again. An item that was trashed on its own keeps its own `deleted_at`, so it stays in trash.
- Trashing an item sets `deleted_at` on that item.
- Trashed lists and items stay for `OFFGRID_LISTS_TRASH_RETENTION_DAYS`, default 30, range 1 to 3650, validated with zod at startup. This setting has the same default as notes, and it is set separately so the modules stay independent.
- A purge worker in `src/workers/` hard-deletes lists trashed longer than the retention. The items go with them through the foreign key, as in [ADR 0041](0041-files-trash-purge-worker.md).
- Trash and restore publish `list-updated-v1` or `item-updated-v1` with the `deletedAt` field. The notes pattern applies. Permanent delete publishes `list-removed-v1` or `item-removed-v1`.

### 8. Events

Each event carries `sourceVersion` ([ADR 0028](0028-calendar-event-time-and-versions.md)). OG-268 and OG-269 fix the exact schemas in `packages/contracts`.

- `list-created-v1`: `listId`, owner (`ownerUserId` or `ownerFamilyId`), `listType`, `title`, `version`.
- `list-updated-v1`: the same fields plus `archived`, `deletedAt` or null, and `version`.
- `list-removed-v1`: `listId`, owner and `version`.
- `item-created-v1`: `itemId`, `listId`, owner, `listType`, `status`, `assigneeUserId` or null, `version`.
- `item-updated-v1`: the same fields plus `deletedAt` or null.
- `item-removed-v1`: `itemId`, `listId`, owner and `version`.

No event carries a title, item text or normalized text ([ADR 0034](0034-files-access-model-trash-and-versions.md) section 9, [ADR 0011](0011-restricted-event-access-and-retention.md)). The issue asks for separate "restored" events. This ADR uses the update event for restore, as the notes module does, so consumers handle one update shape. A separate event can be added later as a new event name without changing these.

### 9. Suggestions

`GET /api/lists/:id/item-suggestions?q=` returns items with these rules:

- The source is live items in live lists of the same `list_type` that the caller can see, excluding items on the current list and trashed items.
- Matching is on `normalized_text`. Normalization is one function in `packages/contracts`: Unicode NFKC, lowercase, accents removed, whitespace collapsed and trimmed. It is run on every write and on the query.
- Prefix matches come first, then other matches containing the query.
- Results are de-duplicated by `normalized_text`. Ranking uses the count of visible items with the same normalized text (use count), then the most recent update.
- The route stays inside the lists schema and makes no call to another module.

### 10. Links

A list is a linkable entity through the relations module ([ADR 0060](0060-generic-linkable-entity-kinds.md)), with the same narrow projection and visibility rules as notes ([ADR 0055](0055-notes-as-linkable-entities.md)). A link is visible only to people who can see both ends. The relations module stores links, and the lists module publishes the projection of a list's title and trash state. Items are not linkable in this milestone.

## Consequences

- Easier: lists reuse the access, trash, version and event patterns of notes, so the implementers reuse tested code. A new list type is a data change, not a code change.
- Easier: one `checked` rule comes from the item status, so the state cannot drift from the status.
- Harder: list trash hides items through the parent, so every item read must check the list. The retention purge depends on that check being in place.
- Harder: assignment clearing on access loss depends on the projection delay of family membership, as for note sharing ([ADR 0021](0021-family-membership.md)).
- Trade-off: suggestion ranking by use count is computed in the query, not stored. It is fine at household scale and can be cached later without a contract change.
- Follow-up: OG-267 writes the scenarios, OG-268, OG-269, OG-270, OG-272 and OG-283 implement these sections, and OG-285 implements the link. The module follows [modules.md](../../.claude/rules/modules.md).
- Reversing a decision here means a new ADR. Released event versions stay valid.

## Links

[ADR 0009](0009-table-ownership-scopes.md), [ADR 0011](0011-restricted-event-access-and-retention.md), [ADR 0021](0021-family-membership.md), [ADR 0026](0026-notifications-map-domain-facts.md), [ADR 0028](0028-calendar-event-time-and-versions.md), [ADR 0034](0034-files-access-model-trash-and-versions.md), [ADR 0041](0041-files-trash-purge-worker.md), [ADR 0053](0053-notes-module.md), [ADR 0054](0054-note-sharing.md), [ADR 0055](0055-notes-as-linkable-entities.md), [ADR 0057](0057-note-mentions.md), [ADR 0060](0060-generic-linkable-entity-kinds.md).
