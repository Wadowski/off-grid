# 0069. Lists: sharees read the live items of a shared list, and suggestions use them

- **Status:** Accepted
- **Amends:** [ADR 0066](0066-lists-module-data-model.md) section 9 (the source of item suggestions) and [ADR 0068](0068-lists-sharing-security-definer.md) (sharee read access)

## Context

[ADR 0066](0066-lists-module-data-model.md) section 9 says item suggestions come from live items in live lists of the same type that the caller can see. A person sees a list when they own it, belong to its family, or hold a share on it ([ADR 0068](0068-lists-sharing-security-definer.md)).

The row-level security on `lists.item` only lets family members and the owning user read items. A person who holds a share on a list can read the list row through `list_sharee_read`, but not its items. A suggestion query for that person would never see the items of lists shared with them, even though they can open those lists.

## Decision

- We will add a read-only policy `item_sharee_read` on `lists.item`. It lets a person with a share on a list (`view` or `edit`) read the live items (`deleted_at IS NULL`) of that list while the list itself is live.
- The policy is `FOR SELECT` only. It gives no insert, update or delete. Write access of an `edit` sharee to items is a separate decision.
- The policy reads `lists.list_access` and `lists.list`, whose policies do not read `lists.item`, so the policies do not recurse. It adds no `SECURITY DEFINER` function.
- Item suggestions use items of the caller's own lists, the lists of the caller's families, and the lists shared with the caller. The query names these lists explicitly, so correctness does not depend on the row-level security alone. The row-level security is the second wall.
- The suggestion response holds only item text and a use count. It never holds list ids, list titles, owners or item ids, so a person learns nothing about a list through suggestions beyond item text that they can already read in that list.

Rejected alternatives: suggestions from own and family lists only, which leaves out lists a person can open and use; a `SECURITY DEFINER` function that returns item texts, which hides a read from the policies and adds a function that [modules.md](../../.claude/rules/modules.md) lists as a controlled exception.

## Consequences

- Easier: suggestions and later item reads for sharees follow one policy, with one migration test.
- Harder: a sharee can now read live item rows of a shared list at the database level. The migration test proves that trashed items, items of trashed lists, removed shares and other people stay hidden, and that the policy allows no write.
- Follow-up: OG-280 shows suggestions in the web app. A decision on item writes by `edit` sharees stays with the issue that adds them.

## Links

[ADR 0009](0009-table-ownership-scopes.md), [ADR 0054](0054-note-sharing.md), [ADR 0066](0066-lists-module-data-model.md), [ADR 0068](0068-lists-sharing-security-definer.md).
