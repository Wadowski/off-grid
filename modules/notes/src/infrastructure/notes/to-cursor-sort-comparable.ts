// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListCursor } from "../../types.js";

export const toCursorSortComparable = (cursor: NoteListCursor): Date | string =>
  cursor.sort === "title" ? cursor.sortValue : new Date(cursor.sortValue);
