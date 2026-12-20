// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findMealPlanItemById } from "../../infrastructure/meal-plans/find-meal-plan-item-by-id.js";
import { toMealPlanItemRecord } from "../../infrastructure/meal-plans/to-meal-plan-item-record.js";
import type { MealPlanItemRecord } from "../../types.js";
import { MealPlanItemNotFoundError } from "../errors/meal-plan-item-not-found-error.js";

export const readMealPlanItemRecord = async (
  tx: ModuleTransaction,
  itemId: string,
): Promise<MealPlanItemRecord> => {
  const item = await findMealPlanItemById(tx, itemId);
  if (item === null) {
    throw new MealPlanItemNotFoundError();
  }
  return toMealPlanItemRecord(item);
};
