// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { encodeIngredientCursor } from "../../domain/ingredients/encode-ingredient-cursor.js";
import { normalizeIngredientName } from "../../domain/ingredients/normalize-ingredient-name.js";
import { findFoodIngredients } from "../../infrastructure/ingredients/find-food-ingredients.js";
import { toIngredientRecord } from "../../infrastructure/ingredients/to-ingredient-record.js";
import type { IngredientPage, IngredientSearchInput } from "../../types.js";

export const searchFoodIngredients = async (
  db: ModuleDatabase,
  input: IngredientSearchInput,
): Promise<IngredientPage> => {
  const rows = await findFoodIngredients(db, input);
  const pageRows = rows.slice(0, input.limit);
  const last = pageRows.at(-1);
  return {
    records: pageRows.map(toIngredientRecord),
    nextCursor:
      rows.length > input.limit && last !== undefined
        ? encodeIngredientCursor({ nameKey: normalizeIngredientName(last.name), id: last.id })
        : null,
  };
};
