// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { findFoodIngredient } from "../../infrastructure/ingredients/find-food-ingredient.js";
import { toIngredientRecord } from "../../infrastructure/ingredients/to-ingredient-record.js";
import type { IngredientRecord } from "../../types.js";
import { IngredientNotFoundError } from "../errors/ingredient-not-found-error.js";

export const getFoodIngredient = async (
  db: ModuleDatabase | ModuleTransaction,
  id: string,
): Promise<IngredientRecord> => {
  const row = await findFoodIngredient(db, id);
  if (row === null) {
    throw new IngredientNotFoundError();
  }
  return toIngredientRecord(row);
};
