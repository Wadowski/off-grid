// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { DirectoryEntry, ShareTargetCursor } from "../../types.js";

export const findDirectoryPage = (
  tx: ModuleTransaction,
  excludedUserId: string,
  query: string | undefined,
  after: ShareTargetCursor | null,
  take: number,
): Promise<DirectoryEntry[]> =>
  tx.notesUserDirectory.findMany({
    where: {
      userId: { not: excludedUserId },
      active: true,
      ...(query === undefined || query === ""
        ? {}
        : { displayName: { contains: query, mode: "insensitive" as const } }),
      ...(after === null
        ? {}
        : {
            OR: [
              { displayName: { gt: after.displayName } },
              { displayName: after.displayName, userId: { gt: after.userId } },
            ],
          }),
    },
    orderBy: [{ displayName: "asc" }, { userId: "asc" }],
    take,
    select: { userId: true, displayName: true },
  });
