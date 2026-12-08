// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderRemovedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteFolderRow } from "../../types.js";

export const publishNoteFolderRemoved = (
  tx: ModuleTransaction,
  folder: NoteFolderRow,
): Promise<number> => {
  const removedVersion = folder.version + 1;
  return publishOwnedEvent(
    rawSqlExecutor(tx),
    noteFolderRemovedV1,
    {
      userId: folder.userId,
      familyId: folder.familyId,
      sourceVersion: removedVersion,
    },
    {
      folderId: folder.folderId,
      ownerUserId: folder.userId,
      ownerFamilyId: folder.familyId,
      version: removedVersion,
    },
  );
};
