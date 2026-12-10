// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toDueOnDay } from "../../domain/notes/to-due-on-day.js";
import type { NoteListCursor, NoteListQuery, NoteRow } from "../../types.js";
import { toNoteSortValue } from "./to-note-sort-value.js";

export const toNoteCursor = (row: NoteRow, query: NoteListQuery): NoteListCursor =>
  query.sort === "due"
    ? {
        sort: "due",
        direction: query.direction,
        dueOn: row.todoDueOn === null ? null : toDueOnDay(row.todoDueOn),
        updatedAt: row.updatedAt.toISOString(),
        noteId: row.noteId,
      }
    : {
        pinned: row.pinned,
        sortValue: toNoteSortValue(row, query.sort),
        noteId: row.noteId,
        sort: query.sort,
        direction: query.direction,
      };
