// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DISPLAY_UNIT_LABELS } from "../food/constants.js";
import type { FoodIngredient } from "../food/types.js";
import { toShownQuantity } from "./to-shown-quantity.js";
import { toStoredUnitCode } from "./to-stored-unit-code.js";
import type { MealDetailIngredient, VersionIngredientLine } from "./types.js";

export const toMealDetailIngredient = (
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
  line: VersionIngredientLine,
): MealDetailIngredient => {
  const ingredient = ingredientsById.get(line.ingredientId);
  return {
    ingredientId: line.ingredientId,
    name: ingredient?.name ?? line.ingredientId,
    displayQuantity: toShownQuantity(line.quantity),
    displayUnitLabel:
      ingredient === undefined ? "" : DISPLAY_UNIT_LABELS[toStoredUnitCode(ingredient.unit)],
  };
};
