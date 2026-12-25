// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealPlanInsert } from "../../types.js";

export const insertMealPlan = async (
  tx: ModuleTransaction,
  plan: MealPlanInsert,
): Promise<void> => {
  await tx.foodMealPlan.create({
    data: {
      id: plan.id,
      userId: plan.owner.userId,
      familyId: plan.owner.familyId,
      planDate: plan.planDate,
    },
  });
};
