// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteListCursor } from "../../types.js";

export const afterNoteCursorCondition = (cursor: NoteListCursor) => {
  const comparison = cursor.direction === "asc" ? "gt" : "lt";
  const sortColumn = NOTE_SORT_COLUMN[cursor.sort];
  const sortValue = new Date(cursor.sortValue);
  return {
    OR: [
      ...(cursor.pinned ? [{ pinned: false }] : []),
      { pinned: cursor.pinned, [sortColumn]: { [comparison]: sortValue } },
      {
        pinned: cursor.pinned,
        [sortColumn]: sortValue,
        noteId: { [comparison]: cursor.noteId },
      },
    ],
  };
};
