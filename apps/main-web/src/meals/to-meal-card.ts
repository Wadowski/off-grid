// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealSearchResult, FoodMealType } from "../food/types.js";
import type { MealCard, MealCardNutrient } from "./types.js";

const nutrientOf = (meal: FoodMealSearchResult, code: string): MealCardNutrient | undefined => {
  const nutrient = meal.nutrition.nutrients.find((candidate) => candidate.code === code);
  return nutrient === undefined
    ? undefined
    : { amountPerServing: nutrient.amountPerServing, partial: nutrient.partial };
};

export const toMealCard = (
  meal: FoodMealSearchResult,
  mealTypes: readonly FoodMealType[],
): MealCard => ({
  mealId: meal.id,
  versionNumber: meal.currentVersionNumber,
  title: meal.currentVersion.title,
  servings: meal.currentVersion.servings,
  coverFileId: meal.currentVersion.coverFileId,
  typeNames: mealTypes
    .filter((type) => meal.typeCodes.includes(type.code))
    .map((type) => type.name),
  energy: nutrientOf(meal, "energy"),
  protein: nutrientOf(meal, "protein"),
  carbohydrates: nutrientOf(meal, "carbohydrates"),
  fat: nutrientOf(meal, "fat"),
});
