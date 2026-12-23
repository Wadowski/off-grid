// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { DEFAULT_INGREDIENT_QUANTITY } from "./constants.js";
import type { DraftIngredientLine } from "./types.js";

export const toDraftLine = (ingredient: FoodIngredient): DraftIngredientLine => ({
  ingredientId: ingredient.id,
  quantity: DEFAULT_INGREDIENT_QUANTITY,
  unitCode: ingredient.unit,
  storedUnit: ingredient.unit,
  optional: false,
});
