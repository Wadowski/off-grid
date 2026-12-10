// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toDueOnDay } from "../../domain/notes/to-due-on-day.js";
import type { NoteAccess, NoteRecord, NoteRow } from "../../types.js";

export const toNoteRecord = (
  row: NoteRow,
  tags: readonly string[],
  access: NoteAccess,
): NoteRecord => ({
  id: row.noteId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  folderId: row.folderId,
  title: row.title,
  content: row.content,
  color: row.color,
  pinned: row.pinned,
  archived: row.archived,
  todo: row.todo,
  todoDueOn: row.todoDueOn === null ? null : toDueOnDay(row.todoDueOn),
  deletedAt: row.deletedAt,
  version: row.version,
  openTodoCount: row.openTodoCount,
  totalTodoCount: row.totalTodoCount,
  tags,
  access,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
