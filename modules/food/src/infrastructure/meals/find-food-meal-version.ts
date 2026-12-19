// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealVersionRow } from "../../types.js";
import { MEAL_VERSION_INCLUDE } from "../../constants.js";

export const findFoodMealVersion = (
  db: ModuleDatabase | ModuleTransaction,
  mealId: string,
  versionNumber: number,
): Promise<MealVersionRow | null> =>
  db.foodMealVersion.findUnique({
    where: { mealId_versionNumber: { mealId, versionNumber } },
    include: MEAL_VERSION_INCLUDE,
  });
