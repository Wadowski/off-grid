// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SharedCoverSource } from "../../types.js";

export const findSharesOfFile = (
  tx: ModuleTransaction,
  fileId: string,
): Promise<SharedCoverSource[]> =>
  tx.filesSharedCover.findMany({
    where: { fileId },
    orderBy: { sharedAt: "desc" },
    distinct: ["userId", "versionId"],
    select: { userId: true, versionId: true },
  });
