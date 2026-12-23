// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toMealDetailIngredient } from "./to-meal-detail-ingredient.js";
import { toMealDetailStep } from "./to-meal-detail-step.js";
import type { FoodMealVersion, MealDetails } from "./types.js";

export const toMealDetails = (
  version: FoodMealVersion,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): MealDetails => ({
  title: version.title,
  ...(version.description === null ? {} : { description: version.description }),
  servings: version.servings,
  ingredients: version.ingredients.map((line) => toMealDetailIngredient(ingredientsById, line)),
  steps: version.steps.map(toMealDetailStep),
});
