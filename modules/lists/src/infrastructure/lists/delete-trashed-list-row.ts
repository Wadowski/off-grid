// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteTrashedListRow = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<number> => {
  const result = await tx.listsList.deleteMany({
    where: { listId, deletedAt: { not: null } },
  });
  return result.count;
};
