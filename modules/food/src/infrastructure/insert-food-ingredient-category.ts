// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { FOOD_LOCALES } from "../constants.js";
import type { CodedNameRow, IngredientCategoryInsert } from "../types.js";

export const insertFoodIngredientCategory = async (
  db: ModuleDatabase,
  category: IngredientCategoryInsert,
): Promise<CodedNameRow> =>
  db.foodIngredientCategory.create({
    data: {
      code: category.code,
      createdBy: category.createdBy,
      translations: {
        create: FOOD_LOCALES.map((locale) => ({ locale, name: category.name })),
      },
    },
    include: { translations: true },
  });
