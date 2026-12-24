// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealPlanItemInsert } from "../../types.js";

export const insertMealPlanItem = async (
  tx: ModuleTransaction,
  item: MealPlanItemInsert,
): Promise<void> => {
  await tx.foodMealPlanItem.create({
    data: {
      id: item.id,
      mealPlanId: item.mealPlanId,
      userId: item.owner.userId,
      familyId: item.owner.familyId,
      mealVersionId: item.mealVersionId,
      foodType: item.foodType,
      startTime: item.startTime,
      durationMinutes: item.durationMinutes,
      servings: item.servings,
      notes: item.notes,
      createdBy: item.createdBy,
    },
  });
};
