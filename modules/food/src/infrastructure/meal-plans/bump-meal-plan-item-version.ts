// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const bumpMealPlanItemVersion = async (
  tx: ModuleTransaction,
  itemId: string,
  expectedVersion: number,
): Promise<number> => {
  const result = await tx.foodMealPlanItem.updateMany({
    where: { id: itemId, version: expectedVersion },
    data: { version: { increment: 1 }, updatedAt: new Date() },
  });
  return result.count;
};
