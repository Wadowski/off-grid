// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanItemRecord } from "../../types.js";

export const toMealPlanItemPayload = (item: MealPlanItemRecord) => ({
  itemId: item.id,
  planId: item.planId,
  date: item.planDate,
  foodType: item.foodType,
  startTime: item.startTime,
  durationMinutes: item.durationMinutes,
  servings: item.servings,
  status: item.status,
  notes: item.notes,
  mealId: item.mealId,
  mealVersionId: item.mealVersionId,
  versionNumber: item.versionNumber,
  title: item.baseTitle,
  version: item.version,
});
