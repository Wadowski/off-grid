// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { pickTranslatedName } from "../domain/pick-translated-name.js";
import { findFoodIngredientCategories } from "../infrastructure/find-food-ingredient-categories.js";
import type { CodedNameRecord, FoodLocale } from "../types.js";

export const listFoodIngredientCategories = async (
  db: ModuleDatabase,
  locale: FoodLocale,
): Promise<{ readonly categories: readonly CodedNameRecord[] }> => {
  const rows = await findFoodIngredientCategories(db);
  return {
    categories: rows.map((row) => ({
      code: row.code,
      name: pickTranslatedName(row.translations, locale),
    })),
  };
};
