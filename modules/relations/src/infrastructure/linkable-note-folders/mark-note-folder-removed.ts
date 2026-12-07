// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderRemoval } from "../../types.js";

export const markNoteFolderRemoved = async (
  tx: ModuleTransaction,
  removal: NoteFolderRemoval,
): Promise<void> => {
  await tx.relationsLinkableNoteFolder.updateMany({
    where: { folderId: removal.folderId },
    data: { deletedAt: removal.deletedAt, sourceVersion: removal.sourceVersion },
  });
};
