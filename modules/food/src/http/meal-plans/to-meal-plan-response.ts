// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isNewerVersionAvailable } from "../../domain/meal-plans/is-newer-version-available.js";
import { pickMealPlanItemTitle } from "../../domain/meal-plans/pick-meal-plan-item-title.js";
import type { FoodLocale, MealPlanItemRecord, MealPlanRecord } from "../../types.js";

export const toMealPlanItemResponse = (item: MealPlanItemRecord, locale: FoodLocale) => ({
  id: item.id,
  date: item.planDate,
  foodType: item.foodType,
  startTime: item.startTime,
  durationMinutes: item.durationMinutes,
  servings: item.servings,
  notes: item.notes,
  status: item.status,
  mealId: item.mealId,
  mealVersionId: item.mealVersionId,
  versionNumber: item.versionNumber,
  latestVersionNumber: item.latestVersionNumber,
  newerVersionAvailable: isNewerVersionAvailable(item.versionNumber, item.latestVersionNumber),
  title: pickMealPlanItemTitle(item, locale),
  version: item.version,
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
  everyone: item.everyone,
  assignees: [...item.assignees],
});

export const toMealPlanResponse = (plan: MealPlanRecord, locale: FoodLocale) => ({
  date: plan.planDate,
  scope: plan.scope,
  canEdit: plan.canEdit,
  notes: plan.notes,
  version: plan.version,
  items: plan.items.map((item) => toMealPlanItemResponse(item, locale)),
});
