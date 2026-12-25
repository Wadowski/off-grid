// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findCachedNutritionOfVersions } from "../../infrastructure/nutrition/find-cached-nutrition-of-versions.js";
import type { MemberPlannedMeal, PlannedMealNutrition } from "../../types.js";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

export const readNutritionOfPlannedMeals = async (
  tx: ModuleTransaction,
  meals: readonly MemberPlannedMeal[],
): Promise<PlannedMealNutrition[]> => {
  const nutritionByVersion = new Map(
    await findCachedNutritionOfVersions(tx, [...new Set(meals.map((meal) => meal.mealVersionId))]),
  );
  const records: PlannedMealNutrition[] = [];
  for (const meal of meals) {
    const nutrition =
      nutritionByVersion.get(meal.mealVersionId) ??
      (await computeVersionNutrition(tx, meal.mealVersionId, meal.versionServings));
    nutritionByVersion.set(meal.mealVersionId, nutrition);
    records.push({ ...meal, nutrition });
  }
  return records;
};
