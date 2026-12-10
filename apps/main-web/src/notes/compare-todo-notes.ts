// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "./types.js";

export const compareTodoNotes = (left: NoteListItem, right: NoteListItem): number => {
  const leftDue = left.todoDueOn ?? null;
  const rightDue = right.todoDueOn ?? null;
  if (leftDue !== rightDue) {
    if (leftDue === null) {
      return 1;
    }
    if (rightDue === null) {
      return -1;
    }
    return leftDue < rightDue ? -1 : 1;
  }
  const byUpdate = Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
  if (byUpdate !== 0) {
    return byUpdate;
  }
  return right.id.localeCompare(left.id);
};
