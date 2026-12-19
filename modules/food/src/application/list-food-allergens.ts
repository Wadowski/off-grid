// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { pickTranslatedName } from "../domain/pick-translated-name.js";
import { findFoodAllergens } from "../infrastructure/find-food-allergens.js";
import type { CodedNameRecord, FoodLocale } from "../types.js";

export const listFoodAllergens = async (
  db: ModuleDatabase,
  locale: FoodLocale,
): Promise<{ readonly allergens: readonly CodedNameRecord[] }> => {
  const rows = await findFoodAllergens(db);
  return {
    allergens: rows.map((row) => ({
      code: row.code,
      name: pickTranslatedName(row.translations, locale),
    })),
  };
};
