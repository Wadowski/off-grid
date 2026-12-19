// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteListShareRow = async (
  tx: ModuleTransaction,
  listId: string,
  sharedWithUserId: string,
): Promise<boolean> => {
  const { count } = await tx.listsListAccess.deleteMany({
    where: { listId, sharedWithUserId },
  });
  return count === 1;
};
