# 0070. Lists as linkable entities: list titles in events, share events and no list-to-list links

- **Status:** Accepted
- **Amends:** [ADR 0066](0066-lists-module-data-model.md) sections 8 and 10 (list events carry the title, list-to-list links are refused) and [ADR 0068](0068-lists-sharing-security-definer.md) section 3 (share events now exist)

## Context

[ADR 0066](0066-lists-module-data-model.md) section 10 makes a list a linkable entity with the rules of [ADR 0055](0055-notes-as-linkable-entities.md): a link is visible only to people who can see both ends, and the relations module keeps a narrow projection of the list. Section 8 lists `title` in `list-created-v1`, and a later sentence says no event carries a title. The code follows the later sentence. The list events are not released, so their shape can still change.

The relations module needs two facts that the list events do not carry today. It needs the title, because a link shows the title of its other end. It needs the shares of a list, because a person a list is shared with sees the links of that list, as a person a note is shared with does. [ADR 0068](0068-lists-sharing-security-definer.md) section 3 publishes no share events.

[ADR 0060](0060-generic-linkable-entity-kinds.md) makes a kind a plug-in. Its pair rule is a list of kinds each kind links with.

## Decision

- We will add `title` to `list-created-v1` and `list-updated-v1`. The events are not released, so the v1 schemas change in place. The title is a personal fact the relations projection needs, and it is stored only in the narrow linkable entity row, as for notes ([ADR 0055](0055-notes-as-linkable-entities.md)). The list title never appears in logs or error messages.
- We will add `list-share-added-v1` (`listId`, owner, `sharedWithUserId`, `accessType`, `version`) and `list-share-removed-v1` (`listId`, owner, `sharedWithUserId`, `version`), published in the same transaction as the share change. They carry no title and no names. The relations module turns them into grants on the linkable entity, with the version rules of the note share events ([ADR 0054](0054-note-sharing.md)).
- We will add the kind `list` to the linkable kinds. It links with `note`, `file` and `calendar-event`, and those three kinds list `list` in their own `linksWith`.
- We will refuse a link between two lists. `list` is not in its own `linksWith`, and the request returns 422 `LINK_PAIR_NOT_ALLOWED`. A list is a plan for a household errand, and a link between two lists has no use yet. A later ADR can lift this.
- A list is seen by its owner, by members of the owning family, and by people it is shared with. A view-only sharee cannot create or delete a link, as for notes.
- Trashing a list hides its links without changing any link row, restoring shows them again, and a permanent delete removes the links.
- Items are not linkable.

Rejected alternatives: leaving the title out and fetching it from the lists module, which breaks the rule that a module reads another module's data only through a projection ([ADR 0002](0002-outbox-events-and-projections.md)); showing links to the owner only, which would hide the links of a shared list from the people who use it.

## Consequences

- Easier: relations treats a list like a note, with one adapter and one projection feed, and no change to the core use cases, routes or OpenAPI paths.
- Harder: the list events carry a personal title, so [ADR 0011](0011-restricted-event-access-and-retention.md) restricted event access applies to them as to note events. Lists publishes two more events.
- A link made by a person a list is shared with, to a file the owner cannot see, is hidden from the owner, as for notes.
- The share events need a share version that survives removal and re-add, as the note share counter does ([ADR 0054](0054-note-sharing.md)). `lists.list_access` has no version today, so the events need a migration and ship after the list link kind. Until then a person a list is shared with does not see its links.
- Follow-up: OG-287 adds the links user interface, and OG-274 adds the shopping calendar event.

## Links

[ADR 0002](0002-outbox-events-and-projections.md), [ADR 0011](0011-restricted-event-access-and-retention.md), [ADR 0054](0054-note-sharing.md), [ADR 0055](0055-notes-as-linkable-entities.md), [ADR 0060](0060-generic-linkable-entity-kinds.md), [ADR 0066](0066-lists-module-data-model.md), [ADR 0068](0068-lists-sharing-security-definer.md).
