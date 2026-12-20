# 0077. List item order, done group and live updates on the list detail

- **Status:** Accepted
- **Cites:** [ADR 0002](0002-outbox-events-and-projections.md), [ADR 0052](0052-list-item-enter-exit-and-skeleton-cross-fade.md), [ADR 0066](0066-lists-module-data-model.md), [ADR 0069](0069-lists-item-read-for-sharees.md)

## Context

The list detail shows the items of one list. ADR 0066 stores a `position` on each item but does not say how the detail orders them, and no read route returns the items of a list. The detail also has to show checked items, and the web has no live channel for list changes.

## Decision

- Open items are ordered by `position` ascending, so new items come last. Checked items (those whose status is the done value of the list type) form a separate "Done" group below the open items, ordered by `position` too. There is no drag reorder; no API sets `position` after an insert.
- The server adds `GET /lists/:id/items`. It returns the live items of a live, visible list in one response, ordered as above, with the ADR 0069 read rules applied through row-level security. Trashed items and items of trashed lists are not returned. The route does not page: a household list is small, and the read is bounded by the item text limit and the number of items the person adds.
- The status values per list type are a constant in `packages/contracts`, mirrored from the `lists.item_status` seed in migration `20261222000200_lists_items`. A test asserts that the constant equals the seed rows. The server stays the source of truth: a status outside the table is refused with 422.
- Live updates use the existing refresh pattern, not a new stream. The detail refreshes when the window gains focus, when the page becomes visible and on an interval (`useSharedFallbackRefresh`). A refresh merges each row by item `version`, and it never replaces a row that has a request in flight. When a refresh brings a change from someone else, the detail shows an in-tab notice.
- The UI is read-only for `view` sharees. Writes by `edit` sharees follow what the server allows; ADR 0069 governs that and this ADR does not change it.

## Rejected alternatives

- A server-sent event stream for list changes. It needs a new server surface and a shared-state review, and it is not needed for the first version of the detail.
- Polling every second. It loads the server for little gain.
- Paging the item read in the first version. The web would read every page anyway for the detail.
- Drag reorder with a new position write. It needs a new route and a design for concurrent moves, and the issue does not ask for it.

## Consequences

- Easier: the detail has one read and one order, and the web needs no new event handling.
- Harder: a change by another person can show up a few seconds late, within the refresh interval. ADR 0002 already accepts eventual consistency for projections, and the UI tolerates a short delay.
- Rollback: the change is additive. Revert the commits. No migration, no event and no data change.

## Links

[ADR 0002](0002-outbox-events-and-projections.md), [ADR 0052](0052-list-item-enter-exit-and-skeleton-cross-fade.md), [ADR 0066](0066-lists-module-data-model.md), [ADR 0069](0069-lists-item-read-for-sharees.md).
