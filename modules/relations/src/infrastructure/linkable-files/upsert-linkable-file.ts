// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableFileUpsert } from "../../types.js";

export const upsertLinkableFile = async (
  tx: ModuleTransaction,
  change: LinkableFileUpsert,
): Promise<void> => {
  const fields = {
    driveId: change.driveId,
    parentId: change.parentId,
    isFolder: change.isFolder,
    name: change.name,
    deletedAt: change.deletedAt,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableFile.upsert({
    where: { fileId: change.fileId },
    create: {
      fileId: change.fileId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
