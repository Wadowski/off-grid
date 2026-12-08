// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NewNoteInput, NoteRow } from "../../types.js";

export const insertNote = (tx: ModuleTransaction, input: NewNoteInput): Promise<NoteRow> => {
  const now = new Date();
  return tx.notesNote.create({
    data: {
      noteId: input.noteId,
      userId: input.ownerUserId,
      familyId: input.ownerFamilyId,
      folderId: input.folderId,
      title: input.title,
      content: input.content,
      color: input.color,
      pinned: input.pinned ?? false,
      archived: input.archived ?? false,
      openTodoCount: input.openTodoCount,
      totalTodoCount: input.totalTodoCount,
      createdAt: now,
      updatedAt: now,
    },
  });
};
