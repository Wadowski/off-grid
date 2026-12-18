// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCursor, ListSortColumn } from "../../types.js";

export const toListCursorWhere = (
  sortColumn: ListSortColumn,
  direction: "asc" | "desc",
  cursor: ListCursor,
) => {
  const sortValue = new Date(cursor.sortValue);
  const comparison = direction === "desc" ? "lt" : "gt";
  const sortCondition =
    sortColumn === "updatedAt"
      ? { updatedAt: { [comparison]: sortValue } }
      : { createdAt: { [comparison]: sortValue } };
  const tieCondition =
    sortColumn === "updatedAt"
      ? { updatedAt: sortValue, listId: { [comparison]: cursor.id } }
      : { createdAt: sortValue, listId: { [comparison]: cursor.id } };
  return { OR: [sortCondition, tieCondition] };
};
