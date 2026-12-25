// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatPlanDate } from "../../domain/meal-plans/format-plan-date.js";
import { formatTimeOfDay } from "../../domain/meal-plans/format-time-of-day.js";
import { resolveAssigneeIds } from "../../domain/meal-plans/resolve-assignee-ids.js";
import type {
  MealPlanAudience,
  MealPlanFoodType,
  MealPlanItemRecord,
  MealPlanItemRow,
  MealPlanItemStatus,
} from "../../types.js";
import { toMealPlanAssignees } from "./to-meal-plan-assignees.js";
import { toMealPlanOwner } from "./to-meal-plan-owner.js";
import { toMealPlanPrepSteps } from "./to-meal-plan-prep-steps.js";

export const toMealPlanItemRecord = (
  row: MealPlanItemRow,
  audience: MealPlanAudience,
): MealPlanItemRecord => {
  const owner = toMealPlanOwner(row);
  const assigneeUserIds = resolveAssigneeIds(
    owner,
    row.assignees.map((assignee) => assignee.memberUserId),
    audience.memberIds,
  );
  const everyone = owner.familyId !== null && row.assignees.length === 0;
  return {
    id: row.id,
    owner,
    everyone,
    assignees: everyone ? [] : toMealPlanAssignees(assigneeUserIds, row.assignees, audience),
    assigneeUserIds,
    planId: row.mealPlanId,
    planDate: formatPlanDate(row.plan.planDate),
    foodType: row.foodType as MealPlanFoodType,
    startTime: formatTimeOfDay(row.startTime),
    durationMinutes: row.durationMinutes,
    servings: row.servings,
    notes: row.notes,
    status: row.status as MealPlanItemStatus,
    mealId: row.mealVersion.mealId,
    mealVersionId: row.mealVersionId,
    versionNumber: row.mealVersion.versionNumber,
    latestVersionNumber: row.mealVersion.meal.currentVersion.versionNumber,
    baseTitle: row.mealVersion.title,
    translations: row.mealVersion.translations,
    prepSteps: toMealPlanPrepSteps(row.mealVersion.steps),
    version: row.version,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
};
