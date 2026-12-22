// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealPlanItemUpdate } from "../../types.js";

export const updateMealPlanItemRow = async (
  tx: ModuleTransaction,
  itemId: string,
  expectedVersion: number,
  next: MealPlanItemUpdate,
): Promise<number> => {
  const result = await tx.foodMealPlanItem.updateMany({
    where: { id: itemId, version: expectedVersion },
    data: {
      mealPlanId: next.mealPlanId,
      mealVersionId: next.mealVersionId,
      foodType: next.foodType,
      startTime: next.startTime,
      durationMinutes: next.durationMinutes,
      servings: next.servings,
      notes: next.notes,
      status: next.status,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
