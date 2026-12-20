// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ComputedMealVersionNutrition } from "../../domain/nutrition/compute-meal-version-nutrition.js";

export const upsertVersionNutrition = async (
  tx: ModuleTransaction,
  mealVersionId: string,
  value: ComputedMealVersionNutrition,
): Promise<void> => {
  const payload = JSON.parse(JSON.stringify(value));
  await tx.foodMealVersionNutrition.upsert({
    where: { mealVersionId },
    create: { mealVersionId, payload, computedAt: new Date() },
    update: { payload, computedAt: new Date() },
  });
};
