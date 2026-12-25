// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { PlannerItem } from "../../../../food/types.js";
import type { PlannerViewProps } from "../../types.js";

export type DayViewProps = Pick<
  PlannerViewProps,
  | "days"
  | "today"
  | "itemsOn"
  | "myItemsOn"
  | "showAssignees"
  | "addAllowed"
  | "energyByItem"
  | "overdueByItem"
  | "onAdd"
> & {
  readonly notice: ReactNode;
  readonly selected: string;
  readonly onSelect: (date: string) => void;
  readonly onOpenActions: (item: PlannerItem) => void;
};
