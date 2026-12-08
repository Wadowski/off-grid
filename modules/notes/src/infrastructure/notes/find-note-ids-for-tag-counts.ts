// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteOwner } from "../../types.js";

export const findNoteIdsForTagCounts = async (
  tx: ModuleTransaction,
  owners: readonly NoteOwner[],
  folderId: string | undefined,
): Promise<string[]> => {
  const rows = await tx.notesNote.findMany({
    where: {
      deletedAt: null,
      archived: false,
      ...(folderId === undefined ? {} : { folderId }),
      OR: owners.map((owner) => ({ userId: owner.ownerUserId, familyId: owner.ownerFamilyId })),
    },
    select: { noteId: true },
  });
  return rows.map((row) => row.noteId);
};
