// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_ITEM_INCLUDE } from "../../constants.js";
import type { MealPlanItemRow } from "../../types.js";

export const findMealPlanItem = (
  db: ModuleDatabase | ModuleTransaction,
  userId: string,
  planDate: Date,
  itemId: string,
): Promise<MealPlanItemRow | null> =>
  db.foodMealPlanItem.findFirst({
    where: { id: itemId, userId, plan: { userId, planDate } },
    include: MEAL_PLAN_ITEM_INCLUDE,
  });
