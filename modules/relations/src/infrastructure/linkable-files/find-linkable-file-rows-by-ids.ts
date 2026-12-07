// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableFileRow } from "../../types.js";

export const findLinkableFileRowsByIds = (
  tx: ModuleTransaction,
  fileIds: readonly string[],
): Promise<LinkableFileRow[]> =>
  tx.relationsLinkableFile.findMany({
    where: { fileId: { in: [...fileIds] } },
    select: {
      fileId: true,
      name: true,
      isFolder: true,
      driveId: true,
      parentId: true,
      deletedAt: true,
    },
  });
