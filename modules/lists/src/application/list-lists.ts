// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { encodeListCursor } from "../domain/encode-list-cursor.js";
import { toListCursor } from "../domain/to-list-cursor.js";
import { countListRows } from "../infrastructure/lists/count-list-rows.js";
import { findListRowsPage, toListSortColumn } from "../infrastructure/lists/find-list-rows-page.js";
import { findOwnFamilyIds } from "../infrastructure/shares/find-own-family-ids.js";
import { countListItemStats } from "../infrastructure/lists/count-list-item-stats.js";
import { toListSummaryRecord } from "../infrastructure/lists/to-list-summary-record.js";
import type { ListCursor, ListListQuery, ListPage, ListsActor } from "../types.js";
import { runAsActor } from "./run-as-actor.js";
import { readListMentions } from "./mentions/read-list-mentions.js";

export const listLists = (
  db: ModuleDatabase,
  actor: ListsActor,
  query: ListListQuery,
  cursor: ListCursor | null,
): Promise<ListPage> =>
  runAsActor(db, actor, async (tx): Promise<ListPage> => {
    const visibility = {
      userId: actor.userId,
      familyIds: await findOwnFamilyIds(tx, actor.userId),
    };
    const rows = await findListRowsPage(tx, query, cursor, visibility);
    const total = await countListRows(tx, query, visibility);
    const mentionsByListId = await readListMentions(
      tx,
      rows.map((row) => row.listId),
    );
    const stats = await countListItemStats(tx, rows);
    const items = rows.map((row) =>
      toListSummaryRecord(row, stats, mentionsByListId.get(row.listId) ?? []),
    );
    const lastItem = items.at(-1);
    const nextCursor =
      items.length === query.limit && lastItem !== undefined
        ? encodeListCursor(toListCursor(toListSortColumn(query.sort), lastItem))
        : null;
    return { items, nextCursor, total };
  });
