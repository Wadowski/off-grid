// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withListsTrashPurgeContext } from "@offgrid/db";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { LISTS_TRASH_PURGE_PAGE_SIZE } from "../constants.js";
import { publishListRemoved } from "../events/publish-list-removed.js";
import { deleteTrashedListRow } from "../infrastructure/lists/delete-trashed-list-row.js";
import { findExpiredTrashedListRows } from "../infrastructure/lists/find-expired-trashed-list-rows.js";
import { toListRecord } from "../infrastructure/lists/to-list-record.js";
import type { ListsTrashPurgeCounts } from "../types.js";

export const purgeExpiredTrashedLists = async (
  db: ModuleDatabase,
  cutoff: Date,
  logger: Logger,
): Promise<ListsTrashPurgeCounts> => {
  let purgedCount = 0;
  for (;;) {
    const pageCount = await db.$transaction(async (tx: ModuleTransaction) => {
      await withListsTrashPurgeContext(tx);
      const rows = await findExpiredTrashedListRows(tx, cutoff, LISTS_TRASH_PURGE_PAGE_SIZE);
      for (const row of rows) {
        const list = toListRecord(row, []);
        await publishListRemoved(tx, list);
        purgedCount += await deleteTrashedListRow(tx, list.id);
      }
      return rows.length;
    });
    if (pageCount < LISTS_TRASH_PURGE_PAGE_SIZE) {
      logger.info("lists trash purge finished", { purgedCount });
      return { purgedCount };
    }
  }
};
