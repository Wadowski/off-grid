// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { syncFamilyMealPlanItem } from "../../application/meal-plan-events/sync-family-meal-plan-item.js";
import { syncMealPlanItemEvent } from "../../application/meal-plan-events/sync-meal-plan-item-event.js";
import type { MealPlanItemChangeEvent } from "../../types.js";

export const applyMealPlanItemChange = async (
  db: ModuleDatabase,
  { userId, familyId, sourceVersion, payload }: MealPlanItemChangeEvent,
): Promise<void> => {
  const item = {
    sourceVersion,
    itemId: payload.itemId,
    date: payload.date,
    foodType: payload.foodType,
    startTime: payload.startTime,
    durationMinutes: payload.durationMinutes,
    title: payload.title,
    prep:
      "prepSteps" in payload
        ? { mealVersionId: payload.mealVersionId, steps: payload.prepSteps }
        : undefined,
  };
  if (userId !== null) {
    await db.$transaction((tx) => syncMealPlanItemEvent(tx, { ...item, userId }));
  } else if (familyId !== null && "assigneeUserIds" in payload) {
    const { assigneeUserIds } = payload;
    await db.$transaction((tx) =>
      syncFamilyMealPlanItem(tx, { ...item, familyId, assigneeUserIds }),
    );
  }
};
