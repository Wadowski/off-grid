// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem, MealPlanItemMove } from "../../../../food/types.js";

export type MovePlannedMealDialogProps = {
  readonly item: FoodMealPlanItem;
  readonly days: readonly string[];
  readonly onClose: () => void;
  readonly onMove: (change: MealPlanItemMove) => Promise<void>;
};
