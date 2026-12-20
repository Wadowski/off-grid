// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealPlanMealRow } from "../../types.js";

export const findMealForPlan = (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
): Promise<MealPlanMealRow | null> =>
  db.foodMeal.findUnique({
    where: { id: mealId },
    select: { id: true, archivedAt: true, currentVersion: { select: { versionNumber: true } } },
  });
