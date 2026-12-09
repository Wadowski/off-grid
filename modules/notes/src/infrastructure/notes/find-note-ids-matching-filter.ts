// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findNoteIdsMatchingFilter = async (
  tx: ModuleTransaction,
  where: object,
  noteIds: readonly string[],
): Promise<string[]> => {
  const rows = await tx.notesNote.findMany({
    where: { AND: [where, { noteId: { in: [...noteIds] } }] },
    select: { noteId: true },
  });
  return rows.map((row) => row.noteId);
};
