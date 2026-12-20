// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCursor, ListSortColumn } from "../../types.js";

const toSortValue = (sortColumn: ListSortColumn, cursor: ListCursor): Date | string =>
  sortColumn === "title" ? cursor.sortValue : new Date(cursor.sortValue);

export const toListCursorWhere = (
  sortColumn: ListSortColumn,
  direction: "asc" | "desc",
  cursor: ListCursor,
) => {
  const sortValue = toSortValue(sortColumn, cursor);
  const comparison = direction === "desc" ? "lt" : "gt";
  return {
    OR: [
      { [sortColumn]: { [comparison]: sortValue } },
      { [sortColumn]: sortValue, listId: { [comparison]: cursor.id } },
    ],
  };
};
