// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { ComputedMealVersionNutrition } from "../../domain/nutrition/compute-meal-version-nutrition.js";

export const findCachedNutritionOfVersions = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionIds: readonly string[],
): Promise<ReadonlyMap<string, ComputedMealVersionNutrition>> => {
  const rows = await db.foodMealVersionNutrition.findMany({
    where: { mealVersionId: { in: [...mealVersionIds] } },
    select: { mealVersionId: true, payload: true },
  });
  return new Map(
    rows.map((row) => [row.mealVersionId, row.payload as unknown as ComputedMealVersionNutrition]),
  );
};
