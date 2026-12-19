// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealVersionInsert } from "../../types.js";
import { toMealTranslationRows } from "./to-meal-translation-rows.js";

export const insertFoodMealVersion = async (
  tx: ModuleTransaction,
  version: MealVersionInsert,
): Promise<void> => {
  const { content } = version;
  await tx.foodMealVersion.create({
    data: {
      id: version.id,
      mealId: version.mealId,
      versionNumber: version.versionNumber,
      title: content.title,
      description: content.description,
      servings: content.servings,
      prepMinutes: content.prepMinutes,
      cookMinutes: content.cookMinutes,
      difficulty: content.difficulty,
      coverFileId: content.coverFileId,
      ingredients: {
        create: content.ingredients.map((line, sortOrder) => ({
          sortOrder,
          ingredientId: line.ingredientId,
          quantity: line.quantity,
          note: line.note,
          optional: line.optional,
        })),
      },
      translations: { create: toMealTranslationRows(content.translations) },
    },
  });
};
