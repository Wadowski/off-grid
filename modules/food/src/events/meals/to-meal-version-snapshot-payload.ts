// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealRecord } from "../../types.js";

export const toMealVersionSnapshotPayload = (meal: MealRecord) => ({
  mealId: meal.id,
  versionNumber: meal.currentVersion.versionNumber,
  title: meal.currentVersion.title,
  description: meal.currentVersion.description,
  servings: meal.currentVersion.servings,
  prepMinutes: meal.currentVersion.prepMinutes,
  cookMinutes: meal.currentVersion.cookMinutes,
  difficulty: meal.currentVersion.difficulty,
  coverFileId: meal.currentVersion.coverFileId,
  ingredients: meal.currentVersion.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    quantity: line.quantity,
    optional: line.optional,
  })),
  version: meal.version,
});
