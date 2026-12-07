// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_SORT_COLUMN } from "../../constants.js";
import type { NoteListCursor, NoteListQuery, NoteRow } from "../../types.js";

export const toNoteCursor = (row: NoteRow, query: NoteListQuery): NoteListCursor => ({
  pinned: row.pinned,
  sortValue: row[NOTE_SORT_COLUMN[query.sort]].toISOString(),
  noteId: row.noteId,
  sort: query.sort,
  direction: query.direction,
});
