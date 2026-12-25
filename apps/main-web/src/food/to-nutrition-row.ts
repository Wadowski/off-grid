// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toNutritionAmount } from "./to-nutrition-amount.js";
import type { FoodMemberNutrition, FoodReferenceData, NutritionRow } from "./types.js";

export const toNutritionRow = (
  code: string,
  nutrition: FoodMemberNutrition,
  reference: FoodReferenceData,
): NutritionRow => {
  const nutrient = reference.nutrients.find((candidate) => candidate.code === code);
  const { totals, daysWithMeals } = nutrition;
  return {
    code,
    name: nutrient?.name ?? code,
    total: toNutritionAmount(totals, code, nutrient?.unit),
    average: toNutritionAmount(totals, code, nutrient?.unit, daysWithMeals),
  };
};
