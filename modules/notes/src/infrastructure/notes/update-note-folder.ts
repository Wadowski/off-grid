// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRow } from "../../types.js";

export const updateNoteFolder = (
  tx: ModuleTransaction,
  noteId: string,
  folderId: string | null,
): Promise<NoteRow> =>
  tx.notesNote.update({
    where: { noteId },
    data: { folderId, version: { increment: 1 }, updatedAt: new Date() },
  });
