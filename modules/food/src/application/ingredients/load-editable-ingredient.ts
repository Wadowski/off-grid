// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isIngredientEditor } from "../../domain/ingredients/is-ingredient-editor.js";
import { findFoodIngredient } from "../../infrastructure/ingredients/find-food-ingredient.js";
import { toIngredientRecord } from "../../infrastructure/ingredients/to-ingredient-record.js";
import type { IngredientRecord } from "../../types.js";
import { IngredientForbiddenError } from "../errors/ingredient-forbidden-error.js";
import { IngredientNotFoundError } from "../errors/ingredient-not-found-error.js";

export const loadEditableIngredient = async (
  tx: ModuleTransaction,
  actorUserId: string,
  id: string,
): Promise<IngredientRecord> => {
  const row = await findFoodIngredient(tx, id);
  if (row === null) {
    throw new IngredientNotFoundError();
  }
  if (!isIngredientEditor(row.createdBy, actorUserId)) {
    throw new IngredientForbiddenError();
  }
  return toIngredientRecord(row);
};
