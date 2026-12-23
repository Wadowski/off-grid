// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealSearchResult } from "../food/types.js";
import type { MealCardNutrient } from "./types.js";

export const toMealCardNutrient = (
  meal: FoodMealSearchResult,
  code: string,
): MealCardNutrient | undefined => {
  const nutrient = meal.nutrition.nutrients.find((candidate) => candidate.code === code);
  return nutrient === undefined
    ? undefined
    : { amountPerServing: nutrient.amountPerServing, partial: nutrient.partial };
};
