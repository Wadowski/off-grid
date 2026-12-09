// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareAccess, NoteShareFullRow } from "../../types.js";

export const updateShareAccess = (
  tx: ModuleTransaction,
  noteId: string,
  sharedWithUserId: string,
  accessType: NoteShareAccess,
): Promise<NoteShareFullRow> =>
  tx.notesNoteShare.update({
    where: { noteId_sharedWithUserId: { noteId, sharedWithUserId } },
    data: { accessType },
  });
