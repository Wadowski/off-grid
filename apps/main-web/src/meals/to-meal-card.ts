// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENERGY_CODE } from "../food/constants.js";
import type { FoodMealSearchResult, FoodMealType } from "../food/types.js";
import { toMealCardNutrient } from "./to-meal-card-nutrient.js";
import type { MealCard } from "./types.js";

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
  energy: toMealCardNutrient(meal, ENERGY_CODE),
  protein: toMealCardNutrient(meal, "protein"),
  carbohydrates: toMealCardNutrient(meal, "carbohydrates"),
  fat: toMealCardNutrient(meal, "fat"),
});
