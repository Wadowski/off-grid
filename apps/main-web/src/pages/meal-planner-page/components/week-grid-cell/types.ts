// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem, PlanFoodType } from "../../../../food/types.js";
import type { PlannerViewProps } from "../../types.js";

export type WeekGridCellProps = Omit<PlannerViewProps, "days" | "today" | "itemsOn"> & {
  readonly date: string;
  readonly foodType: PlanFoodType;
  readonly isToday: boolean;
  readonly items: readonly FoodMealPlanItem[];
};
