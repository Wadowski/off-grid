// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeListItemText } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { encodeSuggestionCursor } from "../../domain/suggestions/encode-suggestion-cursor.js";
import { pageItemSuggestions } from "../../domain/suggestions/page-item-suggestions.js";
import { rankItemSuggestions } from "../../domain/suggestions/rank-item-suggestions.js";
import { toSuggestionCursor } from "../../domain/suggestions/to-suggestion-cursor.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import { findListShareRowsForPerson } from "../../infrastructure/shares/find-list-share-rows-for-person.js";
import { findOwnFamilyIds } from "../../infrastructure/shares/find-own-family-ids.js";
import { findSuggestionSourceListIds } from "../../infrastructure/suggestions/find-suggestion-source-list-ids.js";
import { findSuggestionSourceRows } from "../../infrastructure/suggestions/find-suggestion-source-rows.js";
import type {
  ItemSuggestionOutcome,
  ItemSuggestionQuery,
  ListsActor,
  SuggestionCursor,
} from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";
import { runAsActor } from "../run-as-actor.js";

export const listItemSuggestions = (
  db: ModuleDatabase,
  actor: ListsActor,
  currentListId: string,
  query: ItemSuggestionQuery,
  cursor: SuggestionCursor | null,
): Promise<ItemSuggestionOutcome> =>
  runAsActor(db, actor, async (tx): Promise<ItemSuggestionOutcome> => {
    const current = await findListRow(tx, currentListId);
    if (
      current === null ||
      current.deletedAt !== null ||
      (await loadListAccess(tx, current, actor.userId)) === null
    ) {
      return { outcome: "not-found" };
    }
    const shares = await findListShareRowsForPerson(tx, actor.userId);
    const visibility = {
      userId: actor.userId,
      familyIds: await findOwnFamilyIds(tx, actor.userId),
      sharedListIds: shares.map((share) => share.listId),
    };
    const listIds = await findSuggestionSourceListIds(
      tx,
      current.listType,
      current.listId,
      visibility,
    );
    const normalizedQuery = normalizeListItemText(query.q);
    const rows = await findSuggestionSourceRows(tx, listIds, normalizedQuery);
    const ranked = rankItemSuggestions(rows, normalizedQuery);
    const slice = pageItemSuggestions(ranked, cursor, query.limit);
    const last = slice.items.at(-1);
    return {
      outcome: "found",
      value: {
        items: slice.items.map((item) => ({ text: item.text, useCount: item.useCount })),
        nextCursor:
          slice.hasMore && last !== undefined
            ? encodeSuggestionCursor(toSuggestionCursor(last))
            : null,
      },
    };
  });
