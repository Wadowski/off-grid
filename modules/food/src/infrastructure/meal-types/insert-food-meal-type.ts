// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { FOOD_LOCALES } from "../../constants.js";
import type { CodedNameInsert, CodedNameRow } from "../../types.js";

export const insertFoodMealType = async (
  db: ModuleDatabase,
  mealType: CodedNameInsert,
): Promise<CodedNameRow> =>
  db.foodMealType.create({
    data: {
      code: mealType.code,
      createdBy: mealType.createdBy,
      translations: {
        create: FOOD_LOCALES.map((locale) => ({ locale, name: mealType.name })),
      },
    },
    include: { translations: true },
  });
