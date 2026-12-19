// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemRow, ListItemStatusRow, ListRow, ListSearchItemHit } from "../../types.js";
import { isItemChecked } from "./is-item-checked.js";

export const toListSearchItemHit = (
  item: ListItemRow,
  list: ListRow,
  statuses: readonly ListItemStatusRow[],
): ListSearchItemHit => ({
  kind: "item",
  itemId: item.itemId,
  listId: item.listId,
  text: item.text,
  status: item.status,
  checked: isItemChecked(statuses, item.listType, item.status),
  listTitle: list.title,
  listType: item.listType,
});
