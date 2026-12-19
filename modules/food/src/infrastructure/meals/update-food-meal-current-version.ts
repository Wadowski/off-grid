// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateFoodMealCurrentVersion = async (
  tx: ModuleTransaction,
  mealId: string,
  expectedRowVersion: number,
  currentVersionId: string,
  titleKey: string,
): Promise<number> => {
  const result = await tx.foodMeal.updateMany({
    where: { id: mealId, version: expectedRowVersion, archivedAt: null },
    data: {
      currentVersionId,
      titleKey,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
