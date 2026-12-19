// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { LIST_SORT_COLUMN } from "../../constants.js";
import type {
  ListCursor,
  ListListQuery,
  ListRow,
  ListSortColumn,
  ListVisibility,
} from "../../types.js";
import { toListCursorWhere } from "./to-list-cursor-where.js";
import { toListWhere } from "./to-list-where.js";

export const toListSortColumn = (sort: ListListQuery["sort"]): ListSortColumn =>
  LIST_SORT_COLUMN[sort];

export const findListRowsPage = (
  tx: ModuleTransaction,
  query: ListListQuery,
  cursor: ListCursor | null,
  visibility: ListVisibility,
): Promise<ListRow[]> => {
  const sortColumn = toListSortColumn(query.sort);
  const cursorWhere = cursor === null ? {} : toListCursorWhere(sortColumn, query.direction, cursor);
  return tx.listsList.findMany({
    where: { AND: [toListWhere(query, visibility), cursorWhere] },
    orderBy: [{ [sortColumn]: query.direction }, { listId: query.direction }],
    take: query.limit,
  });
};
