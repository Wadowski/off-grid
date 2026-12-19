// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeListItemText } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { toListSearchItemHit } from "../domain/search/to-list-search-item-hit.js";
import { toListSearchListHit } from "../domain/search/to-list-search-list-hit.js";
import { toListSearchPage } from "../domain/search/to-list-search-page.js";
import { findOwnFamilyIds } from "../infrastructure/shares/find-own-family-ids.js";
import { findAllItemStatuses } from "../infrastructure/search/find-all-item-statuses.js";
import { findItemTextMatches } from "../infrastructure/search/find-item-text-matches.js";
import { findListTitleMatches } from "../infrastructure/search/find-list-title-matches.js";
import { findSearchableListRows } from "../infrastructure/search/find-searchable-list-rows.js";
import { findSharedListIds } from "../infrastructure/search/find-shared-list-ids.js";
import { toSearchableListWhere } from "../infrastructure/search/to-searchable-list-where.js";
import type { ListSearchHit, ListSearchPage, ListSearchQuery, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";

export const searchLists = (
  db: ModuleDatabase,
  actor: ListsActor,
  query: ListSearchQuery,
): Promise<ListSearchPage> =>
  runAsActor(db, actor, async (tx): Promise<ListSearchPage> => {
    const visibility = {
      userId: actor.userId,
      familyIds: await findOwnFamilyIds(tx, actor.userId),
    };
    const searchableWhere = toSearchableListWhere(
      visibility,
      await findSharedListIds(tx, actor.userId),
    );
    const take = query.limit + 1;
    const titleRows = await findListTitleMatches(tx, searchableWhere, query.q, take);
    const listsById = new Map(
      (await findSearchableListRows(tx, searchableWhere)).map((list) => [list.listId, list]),
    );
    const normalizedText = normalizeListItemText(query.q);
    const itemRows =
      normalizedText === ""
        ? []
        : await findItemTextMatches(tx, [...listsById.keys()], normalizedText, take);
    const statuses = await findAllItemStatuses(tx);
    const itemHits: ListSearchHit[] = itemRows.flatMap((item) => {
      const list = listsById.get(item.listId);
      return list === undefined ? [] : [toListSearchItemHit(item, list, statuses)];
    });
    const hits: ListSearchHit[] = [...titleRows.map(toListSearchListHit), ...itemHits];
    return toListSearchPage(hits, query.limit);
  });
