// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlannerItem, PlanFoodType } from "../../../../food/types.js";
import type { DayViewProps } from "../day-view/types.js";

export type DaySectionProps = Pick<
  DayViewProps,
  "energyByItem" | "overdueByItem" | "showAssignees" | "addAllowed" | "onAdd" | "onOpenActions"
> & {
  readonly date: string;
  readonly foodType: PlanFoodType;
  readonly items: readonly PlannerItem[];
};
