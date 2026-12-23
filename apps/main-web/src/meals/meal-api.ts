// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { VersionHistoryEntry } from "@offgrid/ui";
import { webFoodClient } from "../api/web-api-client.js";
import { getFoodIngredient } from "../food/food-api.js";
import type { FoodIngredient } from "../food/types.js";
import { toMealDetails } from "./to-meal-details.js";
import type { MealDetails } from "./types.js";

export type MealDetailsPageData = {
  readonly details: MealDetails;
  readonly versions: readonly VersionHistoryEntry[];
  readonly nutrition: MealNutritionView;
};

export type MealNutritionView = {
  readonly nutrients: readonly {
    readonly code: string;
    readonly amount: number;
    readonly partial: boolean;
  }[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
};

const loadIngredientsById = async (
  ingredientIds: readonly string[],
): Promise<ReadonlyMap<string, FoodIngredient>> => {
  const ingredients = await Promise.all(ingredientIds.map((id) => getFoodIngredient(id)));
  return new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
};

const loadVersionHistory = async (
  mealId: string,
  currentVersionNumber: number,
): Promise<readonly VersionHistoryEntry[]> => {
  const numbers = Array.from({ length: currentVersionNumber }, (_, index) => index + 1);
  const versions = await Promise.all(
    numbers.map((number) => webFoodClient.getMealVersion(mealId, number)),
  );
  return versions
    .map((version) => ({
      id: `${version.mealId}-${version.versionNumber}`,
      number: version.versionNumber,
      publishedAtLabel: version.createdAt.slice(0, 10),
      isCurrent: version.versionNumber === currentVersionNumber,
    }))
    .reverse();
};

const loadNutritionView = async (
  mealId: string,
  versionNumber: number,
): Promise<MealNutritionView> => {
  const nutrition = await webFoodClient.getMealVersionNutrition(mealId, versionNumber);
  return {
    nutrients: nutrition.nutrients.map((nutrient) => ({
      code: nutrient.code,
      amount: nutrient.amountPerServing,
      partial: nutrient.partial,
    })),
    allergenCodes: nutrition.allergenCodes,
    dietTypeCodes: nutrition.dietTypeCodes,
  };
};

export const loadMealDetailsPage = async (mealId: string): Promise<MealDetailsPageData> => {
  const meal = await webFoodClient.getMeal(mealId);
  const ingredientIds = [
    ...new Set(meal.currentVersion.ingredients.map((line) => line.ingredientId)),
  ];
  const [ingredientsById, versions, nutrition] = await Promise.all([
    loadIngredientsById(ingredientIds),
    loadVersionHistory(mealId, meal.currentVersionNumber),
    loadNutritionView(mealId, meal.currentVersionNumber),
  ]);
  return { details: toMealDetails(meal.currentVersion, ingredientsById), versions, nutrition };
};
