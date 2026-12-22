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

export const loadMealDetailsPage = async (mealId: string): Promise<MealDetailsPageData> => {
  const meal = await webFoodClient.getMeal(mealId);
  const ingredientIds = [
    ...new Set(meal.currentVersion.ingredients.map((line) => line.ingredientId)),
  ];
  const [ingredientsById, versions] = await Promise.all([
    loadIngredientsById(ingredientIds),
    loadVersionHistory(mealId, meal.currentVersionNumber),
  ]);
  return { details: toMealDetails(meal.currentVersion, ingredientsById), versions };
};
