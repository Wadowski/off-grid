// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toStoredIngredientQuantity } from "./to-stored-ingredient-quantity.js";
import type { MealIngredientInput, MealIngredientLineValues } from "./types.js";

export const toMealIngredientInput = (line: MealIngredientLineValues): MealIngredientInput => {
  const quantity =
    line.storedQuantity ?? toStoredIngredientQuantity(line.displayQuantity, line.displayUnitCode);
  if (quantity === undefined) {
    throw new RangeError(`Invalid ingredient quantity in unit ${line.displayUnitCode}`);
  }
  return { ingredientId: line.ingredientId, quantity, optional: line.optional };
};
