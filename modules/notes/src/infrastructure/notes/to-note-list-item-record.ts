// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAccessSchema } from "@offgrid/contracts";
import { makeExcerpt } from "../../domain/notes/make-excerpt.js";
import { resolveNoteAccess } from "../../domain/notes/resolve-note-access.js";
import { toDueOnDay } from "../../domain/notes/to-due-on-day.js";
import type { NoteListItemRecord, NoteRow, NoteShareRow, NoteAccess } from "../../types.js";

export const toNoteListItemRecord = (
  row: NoteRow,
  tags: readonly string[],
  shares: readonly NoteShareRow[],
  userId: string,
): NoteListItemRecord => {
  const ownShare = shares.find((share) => share.sharedWithUserId === userId);
  const shareAccess: NoteAccess | null =
    ownShare === undefined ? null : noteShareAccessSchema.parse(ownShare.accessType);
  return {
    id: row.noteId,
    ownerUserId: row.userId,
    ownerFamilyId: row.familyId,
    folderId: row.folderId,
    title: row.title,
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
    access: resolveNoteAccess(
      { ownerUserId: row.userId, ownerFamilyId: row.familyId },
      userId,
      shareAccess,
    ),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    excerpt: makeExcerpt(row.content),
    shared: shares.length > 0,
  };
};
