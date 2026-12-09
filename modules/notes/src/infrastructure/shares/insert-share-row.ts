// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NewNoteShareInput, NoteShareFullRow } from "../../types.js";

export const insertShareRow = (
  tx: ModuleTransaction,
  input: NewNoteShareInput,
): Promise<NoteShareFullRow> =>
  tx.notesNoteShare.create({
    data: {
      noteId: input.noteId,
      sharedWithUserId: input.sharedWithUserId,
      accessType: input.accessType,
      sharedByUserId: input.sharedByUserId,
      familyId: input.ownerFamilyId,
      userId: input.ownerUserId,
    },
  });
