// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteChanges, NoteRow } from "../../types.js";
import { findLiveNoteRow } from "./find-live-note-row.js";

export const updateNoteRow = async (
  tx: ModuleTransaction,
  noteId: string,
  expectedVersion: number,
  changes: NoteChanges,
): Promise<NoteRow | null> => {
  const result = await tx.notesNote.updateMany({
    where: { noteId, version: expectedVersion, deletedAt: null },
    data: {
      title: changes.title,
      content: changes.content,
      color: changes.color,
      openTodoCount: changes.openTodoCount,
      totalTodoCount: changes.totalTodoCount,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count === 0 ? null : findLiveNoteRow(tx, noteId);
};
