// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanScopeFilter } from "@offgrid/contracts";
import { toPlanScopeFilter } from "./to-plan-scope-filter.js";
import type { PlannerItem } from "./types.js";

export const filterItemsByScope = (
  items: readonly PlannerItem[],
  filter: FoodMealPlanScopeFilter,
): readonly PlannerItem[] => {
  if (filter === "all") {
    return items;
  }
  return items.filter((item) => toPlanScopeFilter(item.scope) === filter);
};
