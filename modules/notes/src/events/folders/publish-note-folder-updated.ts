// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderUpdatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { NoteFolderRow } from "../../types.js";
import { toFolderPayload } from "./to-folder-payload.js";

export const publishNoteFolderUpdated = (
  tx: ModuleTransaction,
  folder: NoteFolderRow,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteFolderUpdatedV1,
    {
      userId: folder.userId,
      familyId: folder.familyId,
      sourceVersion: folder.version,
    },
    {
      ...toFolderPayload(folder),
      deletedAt: folder.deletedAt === null ? null : folder.deletedAt.toISOString(),
    },
  );
