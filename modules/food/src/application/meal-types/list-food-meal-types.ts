// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { pickTranslatedName } from "../../domain/pick-translated-name.js";
import { findFoodMealTypes } from "../../infrastructure/meal-types/find-food-meal-types.js";
import type { CodedNameRecord, FoodLocale } from "../../types.js";

export const listFoodMealTypes = async (
  db: ModuleDatabase,
  locale: FoodLocale,
): Promise<readonly CodedNameRecord[]> => {
  const rows = await findFoodMealTypes(db);
  return rows.map((row) => ({
    code: row.code,
    name: pickTranslatedName(row.translations, locale),
  }));
};
