// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toDueOnDate } from "../../domain/notes/to-due-on-date.js";
import type { NoteDueListCursor } from "../../types.js";

// The rows after the cursor in the to-do order: dated notes by end date (ascending or
// descending), then undated notes (nulls last in both directions), then newest update and
// id first inside each date. A tie on the date falls through to the update and id.
export const afterDueNoteCursorCondition = (cursor: NoteDueListCursor) => {
  const updatedAt = new Date(cursor.updatedAt);
  const afterTie = {
    OR: [
      { updatedAt: { lt: updatedAt } },
      { updatedAt, noteId: { lt: cursor.noteId } },
    ],
  };
  if (cursor.dueOn === null) {
    return { todoDueOn: null, ...afterTie };
  }
  const dueOn = toDueOnDate(cursor.dueOn);
  const laterDate = cursor.direction === "asc" ? { gt: dueOn } : { lt: dueOn };
  return {
    OR: [{ todoDueOn: laterDate }, { todoDueOn: null }, { todoDueOn: dueOn, ...afterTie }],
  };
};
