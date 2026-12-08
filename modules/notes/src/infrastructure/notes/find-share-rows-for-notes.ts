// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareRow } from "../../types.js";

export const findShareRowsForNotes = (
  tx: ModuleTransaction,
  noteIds: readonly string[],
): Promise<NoteShareRow[]> =>
  tx.notesNoteShare.findMany({
    where: { noteId: { in: [...noteIds] } },
    select: { noteId: true, sharedWithUserId: true, accessType: true },
  });
