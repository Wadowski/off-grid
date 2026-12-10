// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItemRecord } from "../../types.js";

export const toNoteListItem = (note: NoteListItemRecord) => ({
  id: note.id,
  ownerUserId: note.ownerUserId,
  ownerFamilyId: note.ownerFamilyId,
  folderId: note.folderId,
  title: note.title,
  color: note.color,
  pinned: note.pinned,
  archived: note.archived,
  todo: note.todo,
  todoDueOn: note.todoDueOn,
  deletedAt: note.deletedAt === null ? null : note.deletedAt.toISOString(),
  version: note.version,
  tags: [...note.tags],
  openTodoCount: note.openTodoCount,
  totalTodoCount: note.totalTodoCount,
  access: note.access,
  createdAt: note.createdAt.toISOString(),
  updatedAt: note.updatedAt.toISOString(),
  excerpt: note.excerpt,
  shared: note.shared,
});
