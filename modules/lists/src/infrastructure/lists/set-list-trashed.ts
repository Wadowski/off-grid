// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const setListTrashed = async (
  tx: ModuleTransaction,
  listId: string,
  trashedAt: Date | null,
): Promise<number> => {
  const result = await tx.listsList.updateMany({
    where: { listId, deletedAt: trashedAt === null ? { not: null } : null },
    data: {
      deletedAt: trashedAt,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
