// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem } from "../../../../food/types.js";

export type MealFlagsProps = {
  readonly item: FoodMealPlanItem;
  readonly overdue: readonly string[];
  readonly detailed: boolean;
};
