// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_ITEM_INCLUDE, MEAL_PLAN_ITEMS_ORDER_BY } from "../../constants.js";
import type { MealPlanOwner, MealPlanRow } from "../../types.js";

export const findMealPlansInRange = (
  db: ModuleDatabase | ModuleTransaction,
  owners: readonly MealPlanOwner[],
  from: Date,
  to: Date,
): Promise<MealPlanRow[]> =>
  db.foodMealPlan.findMany({
    where: { OR: [...owners], planDate: { gte: from, lte: to } },
    orderBy: [{ planDate: "asc" }, { familyId: { sort: "asc", nulls: "first" } }],
    include: {
      items: { include: MEAL_PLAN_ITEM_INCLUDE, orderBy: MEAL_PLAN_ITEMS_ORDER_BY },
    },
  });
