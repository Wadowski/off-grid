// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENERGY_CODE } from "./constants.js";
import { toNutritionAmount } from "./to-nutrition-amount.js";
import type { FoodMemberNutrition, FoodNutrientUnit, NutritionMealRow } from "./types.js";

export const toNutritionMealRow = (
  meal: FoodMemberNutrition["days"][number]["meals"][number],
  energyUnit: FoodNutrientUnit | undefined,
): NutritionMealRow => ({
  itemId: meal.itemId,
  mealId: meal.mealId,
  foodType: meal.foodType,
  title: meal.title,
  servings: meal.servings,
  energy:
    meal.energy === null
      ? { text: undefined, partial: false }
      : toNutritionAmount([{ code: ENERGY_CODE, ...meal.energy }], ENERGY_CODE, energyUnit),
});
