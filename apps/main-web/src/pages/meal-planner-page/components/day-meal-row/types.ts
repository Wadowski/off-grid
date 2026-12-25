// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlannerItem, PlannedEnergy } from "../../../../food/types.js";

export type DayMealRowProps = {
  readonly item: PlannerItem;
  readonly energy: PlannedEnergy | undefined;
  readonly overdue: readonly string[];
  readonly showAssignees: boolean;
  readonly onOpenActions: (item: PlannerItem) => void;
};
