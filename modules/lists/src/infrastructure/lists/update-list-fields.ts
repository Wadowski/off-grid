// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export interface ListFieldChanges {
  readonly title?: string;
  readonly archived?: boolean;
}

export const updateListFields = async (
  tx: ModuleTransaction,
  listId: string,
  expectedVersion: number,
  changes: ListFieldChanges,
): Promise<number> => {
  const result = await tx.listsList.updateMany({
    where: { listId, version: expectedVersion, deletedAt: null },
    data: {
      title: changes.title,
      archived: changes.archived,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
