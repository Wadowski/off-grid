// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCursor, ListSortColumn } from "../types.js";

export const isListCursorForSort = (sortColumn: ListSortColumn, cursor: ListCursor): boolean =>
  sortColumn === "title" || !Number.isNaN(Date.parse(cursor.sortValue));
