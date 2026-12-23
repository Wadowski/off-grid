// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem } from "../../../../food/types.js";
import type { PlannedMealHandlers } from "../../types.js";

export type PlannedMealActionsProps = PlannedMealHandlers & {
  readonly item: FoodMealPlanItem;
  readonly onClose: () => void;
};
