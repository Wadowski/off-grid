// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableFileRemoval } from "../../types.js";

export const markLinkableFileRemoved = async (
  tx: ModuleTransaction,
  removal: LinkableFileRemoval,
): Promise<void> => {
  await tx.relationsLinkableFile.updateMany({
    where: { fileId: removal.fileId },
    data: { deletedAt: removal.deletedAt, sourceVersion: removal.sourceVersion },
  });
};
