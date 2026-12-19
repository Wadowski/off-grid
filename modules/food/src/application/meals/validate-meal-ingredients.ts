// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findUsableIngredientIds } from "../../infrastructure/meals/find-usable-ingredient-ids.js";
import type { MealIngredientLine } from "../../types.js";
import { MealIngredientUnusableError } from "../errors/meal-ingredient-unusable-error.js";

export const validateMealIngredients = async (
  tx: ModuleTransaction,
  lines: readonly MealIngredientLine[],
): Promise<void> => {
  const requestedIds = [...new Set(lines.map((line) => line.ingredientId))];
  const usableIds = new Set(await findUsableIngredientIds(tx, requestedIds));
  if (requestedIds.some((id) => !usableIds.has(id))) {
    throw new MealIngredientUnusableError();
  }
};
