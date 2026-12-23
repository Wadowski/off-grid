// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem } from "../../../../food/types.js";

export type WeekStripProps = {
  readonly days: readonly string[];
  readonly selected: string;
  readonly today: string;
  readonly itemsOn: (date: string) => readonly FoodMealPlanItem[];
  readonly onSelect: (date: string) => void;
};
