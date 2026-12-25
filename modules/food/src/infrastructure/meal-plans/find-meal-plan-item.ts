// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_ITEM_INCLUDE } from "../../constants.js";
import type { MealPlanItemRow, MealPlanOwner } from "../../types.js";

export const findMealPlanItem = (
  db: ModuleDatabase | ModuleTransaction,
  owners: readonly MealPlanOwner[],
  planDate: Date,
  itemId: string,
): Promise<MealPlanItemRow | null> =>
  db.foodMealPlanItem.findFirst({
    where: { id: itemId, OR: [...owners], plan: { planDate } },
    include: MEAL_PLAN_ITEM_INCLUDE,
  });
