// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealPlanItemVersionRow } from "../../types.js";

export const findMealPlanVersion = (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
  versionNumber: number,
): Promise<MealPlanItemVersionRow | null> =>
  db.foodMealVersion.findFirst({
    where: { mealId, versionNumber },
    include: {
      translations: true,
      meal: {
        select: { archivedAt: true, currentVersion: { select: { versionNumber: true } } },
      },
    },
  });
