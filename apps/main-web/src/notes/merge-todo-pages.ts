// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "./types.js";

const newestFirst = (left: NoteListItem, right: NoteListItem): number => {
  const byUpdate = Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
  if (byUpdate !== 0) {
    return byUpdate;
  }
  return left.id.localeCompare(right.id);
};

export const mergeTodoPages = (pages: readonly (readonly NoteListItem[])[]): NoteListItem[] =>
  pages.flat().sort(newestFirst);
