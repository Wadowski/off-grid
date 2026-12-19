// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCursor, ListRecord, ListSortColumn } from "../types.js";

export const toListCursor = (sortColumn: ListSortColumn, list: ListRecord): ListCursor => ({
  sortValue: sortColumn === "title" ? list.title : list[sortColumn].toISOString(),
  id: list.id,
});
