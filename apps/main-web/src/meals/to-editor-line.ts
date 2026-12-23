// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toShownQuantity } from "./to-shown-quantity.js";
import type { LoadedIngredientLine, VersionIngredientLine } from "./types.js";

export const toEditorLine = (
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
  line: VersionIngredientLine,
): LoadedIngredientLine => ({
  ingredientId: line.ingredientId,
  displayQuantity: toShownQuantity(line.quantity),
  displayUnitCode: ingredientsById.get(line.ingredientId)?.unit ?? "g",
  optional: line.optional,
  storedQuantity: line.quantity,
});
