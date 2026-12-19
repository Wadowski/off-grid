// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findListRow } from "../infrastructure/lists/find-list-row.js";
import { findListItemRow } from "../infrastructure/items/find-list-item-row.js";
import type { ListItemRow, ListRow } from "../types.js";

export interface LoadedListItem {
  readonly item: ListItemRow;
  readonly list: ListRow;
}

// An item is found only when its list is visible and live (ADR 0066 section 7).
// "live" finds items that are not trashed; "trashed" finds items in the trash.
export const loadListItem = async (
  tx: ModuleTransaction,
  itemId: string,
  state: "live" | "trashed",
): Promise<LoadedListItem | null> => {
  const item = await findListItemRow(tx, itemId);
  if (item === null) {
    return null;
  }
  const list = await findListRow(tx, item.listId);
  if (list === null || list.deletedAt !== null) {
    return null;
  }
  const isTrashed = item.deletedAt !== null;
  if (state === "live" && isTrashed) {
    return null;
  }
  if (state === "trashed" && !isTrashed) {
    return null;
  }
  return { item, list };
};
