// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteColumnListCursor, NoteListCursor } from "../../types.js";
import { afterDueNoteCursorCondition } from "./after-due-note-cursor-condition.js";
import { toCursorSortComparable } from "./to-cursor-sort-comparable.js";

export const afterNoteCursorCondition = (cursor: NoteListCursor) =>
  cursor.sort === "due"
    ? afterDueNoteCursorCondition(cursor)
    : afterColumnNoteCursorCondition(cursor);

const afterColumnNoteCursorCondition = (cursor: NoteColumnListCursor) => {
  const comparison = cursor.direction === "asc" ? "gt" : "lt";
  const sortColumn = NOTE_SORT_COLUMN[cursor.sort];
  const sortValue = toCursorSortComparable(cursor);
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
