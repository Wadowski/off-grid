// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanScopeFilter } from "@offgrid/contracts";

export type PlanScopeFilterProps = {
  readonly value: FoodMealPlanScopeFilter;
  readonly onChange: (value: FoodMealPlanScopeFilter) => void;
};
