// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { DEFAULT_INGREDIENT_QUANTITY } from "./constants.js";
import { toStoredUnitCode } from "./to-stored-unit-code.js";
import type { DraftIngredientLine } from "./types.js";

export const toDraftLine = (ingredient: FoodIngredient): DraftIngredientLine => {
  const storedUnit = toStoredUnitCode(ingredient.unit);
  return {
    ingredientId: ingredient.id,
    quantity: DEFAULT_INGREDIENT_QUANTITY,
    unitCode: storedUnit,
    storedUnit,
    optional: false,
  };
};
