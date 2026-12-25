// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DietTypeCount, PlannedMealNutrition } from "../../types.js";

export const countDietTypes = (meals: readonly PlannedMealNutrition[]): DietTypeCount[] => {
  const codes = meals.flatMap((meal) => meal.nutrition.dietTypeCodes);
  return [...new Set(codes)].sort().map((code) => ({
    code,
    mealCount: codes.filter((candidate) => candidate === code).length,
  }));
};
