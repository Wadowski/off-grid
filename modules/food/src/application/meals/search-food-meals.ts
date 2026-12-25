// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { encodeNameCursor } from "../../domain/names/encode-name-cursor.js";
import { findFoodMeals } from "../../infrastructure/meals/find-food-meals.js";
import { toMealRecord } from "../../infrastructure/meals/to-meal-record.js";
import type { MealPage, MealSearchInput } from "../../types.js";
import { readNutritionOfVersions } from "../nutrition/read-nutrition-of-versions.js";

export const searchFoodMeals = async (
  db: ModuleDatabase,
  actorUserId: string,
  input: MealSearchInput,
): Promise<MealPage> => {
  const rows = await findFoodMeals(db, input);
  const pageRows = rows.slice(0, input.limit);
  const last = pageRows.at(-1);
  return {
    records: await readNutritionOfVersions(db, actorUserId, pageRows.map(toMealRecord), (meal) => ({
      mealVersionId: meal.currentVersion.id,
      servings: meal.currentVersion.servings,
    })),
    nextCursor:
      rows.length > input.limit && last !== undefined
        ? encodeNameCursor({ nameKey: last.titleKey, id: last.id })
        : null,
  };
};
