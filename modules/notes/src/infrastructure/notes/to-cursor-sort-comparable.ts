// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteColumnListCursor } from "../../types.js";

export const toCursorSortComparable = (cursor: NoteColumnListCursor): Date | string =>
  cursor.sort === "title" ? cursor.sortValue : new Date(cursor.sortValue);
