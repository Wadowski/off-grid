// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../../../async-resource/types.js";
import type { PlannerMeal, PlannerMealsResult } from "../../../../food/types.js";

export type MealPickerProps = PlannerMealsResult & {
  readonly status: AsyncStatus;
  readonly query: string;
  readonly selectedId: string;
  readonly onQueryChange: (query: string) => void;
  readonly onSelect: (mealId: string) => void;
  readonly onRetry: () => Promise<void>;
};

export type MealDetailsProps = {
  readonly meal: PlannerMeal;
};
