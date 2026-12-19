// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { pickTranslatedName } from "../domain/pick-translated-name.js";
import { findFoodDietTypes } from "../infrastructure/find-food-diet-types.js";
import type { CodedNameRecord, FoodLocale } from "../types.js";

export const listFoodDietTypes = async (
  db: ModuleDatabase,
  locale: FoodLocale,
): Promise<{ readonly dietTypes: readonly CodedNameRecord[] }> => {
  const rows = await findFoodDietTypes(db);
  return {
    dietTypes: rows.map((row) => ({
      code: row.code,
      name: pickTranslatedName(row.translations, locale),
    })),
  };
};
