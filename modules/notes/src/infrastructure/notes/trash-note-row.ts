// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const trashNoteRow = async (tx: ModuleTransaction, noteId: string): Promise<boolean> => {
  const result = await tx.notesNote.updateMany({
    where: { noteId, deletedAt: null },
    data: { deletedAt: new Date(), version: { increment: 1 } },
  });
  return result.count > 0;
};
