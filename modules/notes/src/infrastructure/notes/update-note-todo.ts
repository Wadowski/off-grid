// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateNoteTodo = async (
  tx: ModuleTransaction,
  noteId: string,
  change: { readonly todo: boolean; readonly todoDueOn: Date | null },
): Promise<boolean> => {
  const result = await tx.notesNote.updateMany({
    where: { noteId, deletedAt: null },
    data: {
      todo: change.todo,
      todoDueOn: change.todoDueOn,
      version: { increment: 1 },
    },
  });
  return result.count > 0;
};
