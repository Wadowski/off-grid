// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanAssigneeRecord, MealPlanAssigneeRow, MealPlanAudience } from "../../types.js";

export const toMealPlanAssignees = (
  userIds: readonly string[],
  rows: readonly MealPlanAssigneeRow[],
  audience: MealPlanAudience,
): MealPlanAssigneeRecord[] =>
  userIds.map((userId) => ({
    userId,
    displayName: audience.displayNames.get(userId) ?? null,
    servings: rows.find((row) => row.memberUserId === userId)?.servings?.toNumber() ?? null,
  }));
