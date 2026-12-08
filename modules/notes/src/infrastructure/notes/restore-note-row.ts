// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const restoreNoteRow = async (tx: ModuleTransaction, noteId: string): Promise<boolean> => {
  const result = await tx.notesNote.updateMany({
    where: { noteId, deletedAt: { not: null } },
    data: { deletedAt: null, version: { increment: 1 } },
  });
  return result.count > 0;
};
