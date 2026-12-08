// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteTrashCursor, NoteRow } from "../../types.js";

export const findExpiredTrashedNoteRows = (
  tx: ModuleTransaction,
  cutoff: Date,
  after: NoteTrashCursor | null,
  take: number,
): Promise<NoteRow[]> =>
  tx.notesNote.findMany({
    where: {
      deletedAt: { not: null, lt: cutoff },
      ...(after === null ? {} : afterExpiredCondition(after)),
    },
    orderBy: [{ deletedAt: "asc" }, { noteId: "asc" }],
    take,
  });

const afterExpiredCondition = (after: NoteTrashCursor) => {
  const deletedAt = new Date(after.deletedAt);
  return {
    OR: [{ deletedAt: { gt: deletedAt } }, { deletedAt, noteId: { gt: after.noteId } }],
  };
};
