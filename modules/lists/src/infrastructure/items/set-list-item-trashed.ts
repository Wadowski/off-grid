// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

// Trashes (trashedAt set) or restores (trashedAt null) an item. Version is bumped, not checked.
export const setListItemTrashed = async (
  tx: ModuleTransaction,
  itemId: string,
  trashedAt: Date | null,
  actorUserId: string,
): Promise<number> => {
  const result = await tx.listsItem.updateMany({
    where: { itemId, deletedAt: trashedAt === null ? { not: null } : null },
    data: {
      deletedAt: trashedAt,
      updatedByUserId: actorUserId,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
