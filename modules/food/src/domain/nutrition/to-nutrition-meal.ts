// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENERGY_NUTRIENT_CODE } from "../../constants.js";
import type { NutritionMeal, PlannedMealNutrition } from "../../types.js";
import { sumMemberNutrients } from "./sum-member-nutrients.js";

export const toNutritionMeal = (meal: PlannedMealNutrition): NutritionMeal => {
  const energy = sumMemberNutrients([meal]).find((total) => total.code === ENERGY_NUTRIENT_CODE);
  return {
    itemId: meal.itemId,
    mealId: meal.mealId,
    foodType: meal.foodType,
    startTime: meal.startTime,
    title: meal.title,
    servings: meal.servings,
    energy: energy === undefined ? null : { amount: energy.amount, partial: energy.partial },
  };
};
