// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { findFoodMeal } from "../../infrastructure/meals/find-food-meal.js";
import { toMealRecord } from "../../infrastructure/meals/to-meal-record.js";
import type { MealRecord } from "../../types.js";
import { MealNotFoundError } from "../errors/meal-not-found-error.js";

export const getFoodMeal = async (
  db: ModuleDatabase | ModuleTransaction,
  id: string,
): Promise<MealRecord> => {
  const row = await findFoodMeal(db, id);
  if (row === null) {
    throw new MealNotFoundError();
  }
  return toMealRecord(row);
};
