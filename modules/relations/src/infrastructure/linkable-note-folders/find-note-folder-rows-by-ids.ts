// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteFolderChainRow } from "../../types.js";

export const findNoteFolderRowsByIds = (
  tx: ModuleTransaction,
  folderIds: readonly string[],
): Promise<Array<NoteFolderChainRow & { folderId: string }>> =>
  tx.relationsLinkableNoteFolder.findMany({
    where: { folderId: { in: [...folderIds] } },
    select: { folderId: true, parentId: true, deletedAt: true },
  });
