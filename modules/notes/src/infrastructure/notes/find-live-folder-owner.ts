// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteOwner } from "../../types.js";

export const findLiveFolderOwner = async (
  tx: ModuleTransaction,
  folderId: string,
): Promise<NoteOwner | null> => {
  const row = await tx.notesFolder.findFirst({
    where: { folderId, deletedAt: null },
    select: { userId: true, familyId: true },
  });
  return row === null ? null : { ownerUserId: row.userId, ownerFamilyId: row.familyId };
};
