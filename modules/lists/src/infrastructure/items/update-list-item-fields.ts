// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export interface ListItemFieldChanges {
  readonly text?: string;
  readonly normalizedText?: string;
  readonly status?: string;
  readonly assigneeUserId?: string | null;
}

// Changes only a live item at the expected version and bumps the version. Returns the rows changed.
export const updateListItemFields = async (
  tx: ModuleTransaction,
  itemId: string,
  expectedVersion: number,
  actorUserId: string,
  changes: ListItemFieldChanges,
): Promise<number> => {
  const result = await tx.listsItem.updateMany({
    where: { itemId, version: expectedVersion, deletedAt: null },
    data: {
      text: changes.text,
      normalizedText: changes.normalizedText,
      status: changes.status,
      assigneeUserId: changes.assigneeUserId,
      updatedByUserId: actorUserId,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
