// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareFullRow } from "../../types.js";

export const findShareRow = (
  tx: ModuleTransaction,
  noteId: string,
  sharedWithUserId: string,
): Promise<NoteShareFullRow | null> =>
  tx.notesNoteShare.findUnique({
    where: { noteId_sharedWithUserId: { noteId, sharedWithUserId } },
  });
