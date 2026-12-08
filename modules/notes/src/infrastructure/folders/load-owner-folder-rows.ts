// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderRow, NoteOwner } from "../../types.js";

export const loadOwnerFolderRows = (
  tx: ModuleTransaction,
  owner: NoteOwner,
): Promise<NoteFolderRow[]> =>
  tx.notesFolder.findMany({
    where: { userId: owner.ownerUserId, familyId: owner.ownerFamilyId },
  });
