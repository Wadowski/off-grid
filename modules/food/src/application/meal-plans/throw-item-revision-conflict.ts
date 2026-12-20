// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findMealPlanItemById } from "../../infrastructure/meal-plans/find-meal-plan-item-by-id.js";
import { MealPlanRevisionConflictError } from "../errors/meal-plan-revision-conflict-error.js";

export const throwItemRevisionConflict = async (
  tx: ModuleTransaction,
  itemId: string,
): Promise<never> => {
  const current = await findMealPlanItemById(tx, itemId);
  throw new MealPlanRevisionConflictError(current?.version ?? 1);
};
