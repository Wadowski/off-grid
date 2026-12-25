// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanItem } from "./types.js";

export const isMyMeal = (item: FoodMealPlanItem, userId: string): boolean =>
  item.everyone || item.assignees.some((assignee) => assignee.userId === userId);
