// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { StoredLinkableFile } from "../../types.js";

export const findStoredLinkableFile = async (
  tx: ModuleTransaction,
  fileId: string,
): Promise<StoredLinkableFile | null> =>
  tx.relationsLinkableFile.findUnique({
    where: { fileId },
    select: { sourceVersion: true, driveId: true },
  });
