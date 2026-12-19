// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findFoodNutrients } from "../infrastructure/find-food-nutrients.js";
import { pickTranslatedName } from "../domain/pick-translated-name.js";
import type { FoodLocale, NutrientRecord } from "../types.js";

export const listFoodNutrients = async (
  db: ModuleDatabase,
  locale: FoodLocale,
): Promise<{ readonly nutrients: readonly NutrientRecord[] }> => {
  const rows = await findFoodNutrients(db);
  return {
    nutrients: rows.map((row) => ({
      code: row.code,
      group: row.nutrientGroup as NutrientRecord["group"],
      unit: row.unit as NutrientRecord["unit"],
      name: pickTranslatedName(row.translations, locale),
    })),
  };
};
