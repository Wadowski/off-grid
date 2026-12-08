// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderChanges, NoteFolderRow } from "../../types.js";

export const updateFolderRow = (
  tx: ModuleTransaction,
  folderId: string,
  changes: NoteFolderChanges,
): Promise<NoteFolderRow> =>
  tx.notesFolder.update({
    where: { folderId },
    data: {
      name: changes.name,
      parentId: changes.parentId,
      deletedAt: changes.deletedAt,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
