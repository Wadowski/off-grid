// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { findFoodMealVersion } from "../../infrastructure/meals/find-food-meal-version.js";
import { toMealVersionRecord } from "../../infrastructure/meals/to-meal-version-record.js";
import type { MealVersionRecord } from "../../types.js";
import { MealVersionNotFoundError } from "../errors/meal-version-not-found-error.js";

export const getFoodMealVersion = async (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
  versionNumber: number,
): Promise<MealVersionRecord> => {
  const row = await findFoodMealVersion(db, mealId, versionNumber);
  if (row === null) {
    throw new MealVersionNotFoundError();
  }
  return toMealVersionRecord(row);
};
