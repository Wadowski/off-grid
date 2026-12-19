// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { isUniqueViolation } from "../domain/is-unique-violation.js";
import { toIngredientCategoryCode } from "../domain/to-ingredient-category-code.js";
import { insertFoodIngredientCategory } from "../infrastructure/insert-food-ingredient-category.js";
import type { CreateIngredientCategoryOutcome } from "../types.js";
import { pickTranslatedName } from "../domain/pick-translated-name.js";

export const createFoodIngredientCategory = async (
  db: ModuleDatabase,
  actorUserId: string,
  name: string,
): Promise<CreateIngredientCategoryOutcome> => {
  const code = toIngredientCategoryCode(name);
  if (code === null) {
    return { outcome: "invalid" };
  }
  try {
    const row = await insertFoodIngredientCategory(db, { code, name, createdBy: actorUserId });
    return {
      outcome: "created",
      value: { code: row.code, name: pickTranslatedName(row.translations, "en") },
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { outcome: "conflict" };
    }
    throw error;
  }
};
