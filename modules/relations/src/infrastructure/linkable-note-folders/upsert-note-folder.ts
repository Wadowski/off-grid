// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderUpsert } from "../../types.js";

export const upsertNoteFolder = async (
  tx: ModuleTransaction,
  change: NoteFolderUpsert,
): Promise<void> => {
  const fields = {
    parentId: change.parentFolderId,
    deletedAt: change.deletedAt,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableNoteFolder.upsert({
    where: { folderId: change.folderId },
    create: {
      folderId: change.folderId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
