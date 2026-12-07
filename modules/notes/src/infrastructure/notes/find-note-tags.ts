// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findNoteTags = async (tx: ModuleTransaction, noteId: string): Promise<string[]> => {
  const rows = await tx.notesNoteTag.findMany({
    where: { noteId },
    orderBy: { tag: "asc" },
    select: { tag: true },
  });
  return rows.map((row) => row.tag);
};
