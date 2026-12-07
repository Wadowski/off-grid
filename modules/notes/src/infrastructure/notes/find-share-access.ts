// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { noteShareAccessSchema } from "@offgrid/contracts";
import type { NoteAccess } from "../../types.js";

export const findShareAccess = async (
  tx: ModuleTransaction,
  noteId: string,
  userId: string,
): Promise<NoteAccess | null> => {
  const row = await tx.notesNoteShare.findUnique({
    where: { noteId_sharedWithUserId: { noteId, sharedWithUserId: userId } },
    select: { accessType: true },
  });
  return row === null ? null : noteShareAccessSchema.parse(row.accessType);
};
