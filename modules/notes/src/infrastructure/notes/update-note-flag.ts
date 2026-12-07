// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFlag } from "../../types.js";

export const updateNoteFlag = async (
  tx: ModuleTransaction,
  noteId: string,
  flag: NoteFlag,
  value: boolean,
): Promise<boolean> => {
  const result = await tx.notesNote.updateMany({
    where: { noteId, deletedAt: null, [flag]: !value },
    data: {
      [flag]: value,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count > 0;
};
