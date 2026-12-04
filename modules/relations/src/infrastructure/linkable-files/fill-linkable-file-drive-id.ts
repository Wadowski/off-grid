// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const fillLinkableFileDriveId = async (
  tx: ModuleTransaction,
  fileId: string,
  driveId: string,
): Promise<void> => {
  await tx.relationsLinkableFile.updateMany({
    where: { fileId, driveId: null },
    data: { driveId },
  });
};
