// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteCardValues, NoteListItem } from "./types.js";

export const toNoteCardValues = (item: NoteListItem): NoteCardValues => ({
  updatedAt: new Date(item.updatedAt),
  progress:
    item.totalTodoCount > 0
      ? { done: item.totalTodoCount - item.openTodoCount, total: item.totalTodoCount }
      : null,
  shared: item.shared,
  pinned: item.pinned,
  untitled: item.title.trim().length === 0,
});
