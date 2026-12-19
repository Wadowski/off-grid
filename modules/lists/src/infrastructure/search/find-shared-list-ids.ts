// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findSharedListIds = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<string[]> => {
  const rows = await tx.listsListAccess.findMany({
    where: { sharedWithUserId: userId },
    select: { listId: true },
  });
  return rows.map((row) => row.listId);
};
