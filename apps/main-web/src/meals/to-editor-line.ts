// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toShownQuantity } from "./to-shown-quantity.js";
import { toStoredUnitCode } from "./to-stored-unit-code.js";
import type { MealIngredientLineValues, VersionIngredientLine } from "./types.js";

export const toEditorLine = (
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
  line: VersionIngredientLine,
): MealIngredientLineValues => ({
  ingredientId: line.ingredientId,
  displayQuantity: toShownQuantity(line.quantity),
  displayUnitCode: toStoredUnitCode(ingredientsById.get(line.ingredientId)?.unit ?? "g"),
  optional: line.optional,
});
