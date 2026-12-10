// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { escapeLikePattern } from "@offgrid/db";
import type { FileRecord, FileSearchCursor, FileSearchQuery } from "../../types.js";
import { afterSearchCursorCondition } from "./after-search-cursor-condition.js";
import { toFileRecord } from "./to-file-record.js";

export const findSearchRows = async (
  tx: ModuleTransaction,
  input: Pick<FileSearchQuery, "q" | "driveIds" | "includeFolders"> & {
    readonly cursor: FileSearchCursor | null;
    readonly take: number;
  },
): Promise<FileRecord[]> => {
  const rows = await tx.filesFile.findMany({
    where: {
      driveId: { in: [...input.driveIds] },
      isFolder: input.includeFolders ? undefined : false,
      deletedAt: null,
      AND: [
        { name: { contains: escapeLikePattern(input.q), mode: "insensitive" } },
        ...(input.cursor === null ? [] : [afterSearchCursorCondition(input.cursor)]),
      ],
    },
    orderBy: [{ name: "asc" }, { fileId: "asc" }],
    take: input.take,
  });
  return rows.map(toFileRecord);
};
