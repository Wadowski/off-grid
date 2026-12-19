// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const archiveFoodMealRow = async (tx: ModuleTransaction, id: string): Promise<number> => {
  const now = new Date();
  const result = await tx.foodMeal.updateMany({
    where: { id, archivedAt: null },
    data: { archivedAt: now, updatedAt: now, version: { increment: 1 } },
  });
  return result.count;
};
