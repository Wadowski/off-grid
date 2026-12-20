// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemStats, ListRow } from "../../types.js";
import { findAllItemStatuses } from "../search/find-all-item-statuses.js";

const EMPTY_STATS: ListItemStats = { itemCount: 0, checkedCount: 0, sharedWithCount: 0 };

export const countListItemStats = async (
  tx: ModuleTransaction,
  rows: readonly ListRow[],
): Promise<Map<string, ListItemStats>> => {
  const listIds = rows.map((row) => row.listId);
  const listTypeById = new Map(rows.map((row) => [row.listId, row.listType]));
  const statuses = await findAllItemStatuses(tx);
  const doneKeys = new Set(
    statuses
      .filter((status) => status.isDone)
      .map((status) => `${status.listType}:${status.status}`),
  );
  const itemGroups = await tx.listsItem.groupBy({
    by: ["listId", "status"],
    where: { listId: { in: listIds }, deletedAt: null },
    _count: { _all: true },
  });
  const shareGroups = await tx.listsListAccess.groupBy({
    by: ["listId"],
    where: { listId: { in: listIds } },
    _count: { _all: true },
  });
  const stats = new Map<string, ListItemStats>();
  for (const group of itemGroups) {
    const current = stats.get(group.listId) ?? EMPTY_STATS;
    const isDone = doneKeys.has(`${listTypeById.get(group.listId)}:${group.status}`);
    stats.set(group.listId, {
      ...current,
      itemCount: current.itemCount + group._count._all,
      checkedCount: current.checkedCount + (isDone ? group._count._all : 0),
    });
  }
  for (const group of shareGroups) {
    const current = stats.get(group.listId) ?? EMPTY_STATS;
    stats.set(group.listId, { ...current, sharedWithCount: group._count._all });
  }
  return stats;
};
