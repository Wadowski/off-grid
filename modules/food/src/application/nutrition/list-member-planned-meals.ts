// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { pickMealPlanItemTitle } from "../../domain/meal-plans/pick-meal-plan-item-title.js";
import { resolveMemberServings } from "../../domain/nutrition/resolve-member-servings.js";
import { toMealPlanItemRecord } from "../../infrastructure/meal-plans/to-meal-plan-item-record.js";
import type { FoodLocale, MealPlanAudience, MealPlanRow, MemberPlannedMeal } from "../../types.js";

export const listMemberPlannedMeals = (
  plans: readonly MealPlanRow[],
  audience: MealPlanAudience,
  memberUserId: string,
  locale: FoodLocale,
): MemberPlannedMeal[] =>
  plans
    .flatMap((plan) => plan.items)
    .map((row) => ({ row, item: toMealPlanItemRecord(row, audience) }))
    .filter(({ item }) => item.status !== "skipped" && item.assigneeUserIds.includes(memberUserId))
    .map(({ row, item }) => ({
      date: item.planDate,
      itemId: item.id,
      mealId: item.mealId,
      mealVersionId: item.mealVersionId,
      versionServings: row.mealVersion.servings,
      foodType: item.foodType,
      startTime: item.startTime,
      title: pickMealPlanItemTitle(item, locale),
      servings: resolveMemberServings(item.assignees, memberUserId),
    }));
