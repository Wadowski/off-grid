// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webFoodClient } from "../api/web-api-client.js";
import { loadFoodReferenceData } from "../food/food-api.js";
import { loadIngredientsById } from "./load-ingredients-by-id.js";
import { loadVersionHistory } from "./load-version-history.js";
import { toMealDetails } from "./to-meal-details.js";
import { toMealNutritionView } from "./to-meal-nutrition-view.js";
import type { MealDetailsPageData } from "./types.js";

export const loadMealDetailsPage = async (
  mealId: string,
  language: string,
): Promise<MealDetailsPageData> => {
  const meal = await webFoodClient.getMeal(mealId);
  const [ingredientsById, versions, nutrition, reference] = await Promise.all([
    loadIngredientsById(meal.currentVersion.ingredients),
    loadVersionHistory(mealId, meal.currentVersionNumber, language),
    webFoodClient.getMealVersionNutrition(mealId, meal.currentVersionNumber),
    loadFoodReferenceData(),
  ]);
  return {
    details: toMealDetails(meal.currentVersion, ingredientsById),
    versions,
    nutrition: toMealNutritionView(nutrition, reference),
  };
};
