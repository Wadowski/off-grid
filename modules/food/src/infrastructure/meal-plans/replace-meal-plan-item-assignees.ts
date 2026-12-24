// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealPlanAssigneeInput } from "../../types.js";

export const replaceMealPlanItemAssignees = async (
  tx: ModuleTransaction,
  familyId: string,
  itemId: string,
  assignees: readonly MealPlanAssigneeInput[],
): Promise<void> => {
  await tx.foodMealPlanItemAssignee.deleteMany({ where: { mealPlanItemId: itemId } });
  await tx.foodMealPlanItemAssignee.createMany({
    data: assignees.map((assignee) => ({
      mealPlanItemId: itemId,
      memberUserId: assignee.userId,
      familyId,
      servings: assignee.servings ?? null,
    })),
  });
};
