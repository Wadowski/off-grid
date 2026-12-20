// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_ITEM_INCLUDE, MEAL_PLAN_ITEMS_ORDER_BY } from "../../constants.js";
import type { MealPlanRow } from "../../types.js";

export const findMealPlanByDate = (
  db: ModuleDatabase | ModuleTransaction,
  userId: string,
  planDate: Date,
): Promise<MealPlanRow | null> =>
  db.foodMealPlan.findFirst({
    where: { userId, planDate },
    include: {
      items: { include: MEAL_PLAN_ITEM_INCLUDE, orderBy: MEAL_PLAN_ITEMS_ORDER_BY },
    },
  });
