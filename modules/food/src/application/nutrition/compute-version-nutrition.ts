// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import {
  computeMealVersionNutrition,
  type ComputedMealVersionNutrition,
} from "../../domain/nutrition/compute-meal-version-nutrition.js";
import { findVersionIngredientLines } from "../../infrastructure/nutrition/find-version-ingredient-lines.js";
import { upsertVersionNutrition } from "../../infrastructure/nutrition/upsert-version-nutrition.js";

// Recomputes and stores the cache for one version, from its current ingredients.
export const computeVersionNutrition = async (
  tx: ModuleTransaction,
  mealVersionId: string,
  servings: number,
): Promise<ComputedMealVersionNutrition> => {
  const lines = await findVersionIngredientLines(tx, mealVersionId);
  const value = computeMealVersionNutrition(servings, lines);
  await upsertVersionNutrition(tx, mealVersionId, value);
  return value;
};
