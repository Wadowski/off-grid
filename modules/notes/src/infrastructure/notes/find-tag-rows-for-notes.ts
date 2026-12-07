// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteTagRow } from "../../types.js";

export const findTagRowsForNotes = (
  tx: ModuleTransaction,
  noteIds: readonly string[],
): Promise<NoteTagRow[]> =>
  tx.notesNoteTag.findMany({
    where: { noteId: { in: [...noteIds] } },
    select: { noteId: true, tag: true },
  });
