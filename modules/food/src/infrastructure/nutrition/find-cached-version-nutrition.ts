// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { ComputedMealVersionNutrition } from "../../domain/nutrition/compute-meal-version-nutrition.js";

export const findCachedVersionNutrition = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionId: string,
): Promise<ComputedMealVersionNutrition | null> => {
  const row = await db.foodMealVersionNutrition.findUnique({
    where: { mealVersionId },
    select: { payload: true },
  });
  return row === null ? null : (row.payload as unknown as ComputedMealVersionNutrition);
};
