// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readListShareUserIds = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<string[]> =>
  (
    await tx.listsListAccess.findMany({
      where: { listId },
      select: { sharedWithUserId: true },
    })
  ).map((row) => row.sharedWithUserId);
