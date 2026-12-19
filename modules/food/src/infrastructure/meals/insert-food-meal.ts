// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealInsert } from "../../types.js";

export const insertFoodMeal = async (tx: ModuleTransaction, meal: MealInsert): Promise<void> => {
  await tx.foodMeal.create({
    data: {
      id: meal.id,
      createdBy: meal.createdBy,
      currentVersionId: meal.currentVersionId,
      forkedFromVersionId: meal.forkedFromVersionId,
      titleKey: meal.titleKey,
    },
  });
};
