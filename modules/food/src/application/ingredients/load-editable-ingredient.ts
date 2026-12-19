// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isIngredientEditor } from "../../domain/ingredients/is-ingredient-editor.js";
import type { IngredientRecord } from "../../types.js";
import { IngredientForbiddenError } from "../errors/ingredient-forbidden-error.js";
import { getFoodIngredient } from "./get-food-ingredient.js";

export const loadEditableIngredient = async (
  tx: ModuleTransaction,
  actorUserId: string,
  id: string,
): Promise<IngredientRecord> => {
  const ingredient = await getFoodIngredient(tx, id);
  if (!isIngredientEditor(ingredient.createdBy, actorUserId)) {
    throw new IngredientForbiddenError();
  }
  return ingredient;
};
