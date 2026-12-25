// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemRemovedV1, mealPlanItemRemovedV2 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { removeFamilyMealPlanItem } from "../../application/meal-plan-events/remove-family-meal-plan-item.js";
import { removeMealPlanItemEvents } from "../../application/meal-plan-events/remove-meal-plan-item-events.js";
import { syncFamilyMealPlanItem } from "../../application/meal-plan-events/sync-family-meal-plan-item.js";
import { syncMealPlanItemEvent } from "../../application/meal-plan-events/sync-meal-plan-item-event.js";
import type { MealPlanItemEvent } from "../../types.js";

export const applyMealPlanItemEvent = async (
  db: ModuleDatabase,
  event: MealPlanItemEvent,
): Promise<void> => {
  const { userId, familyId, sourceVersion, payload } = event;
  if (event.type === mealPlanItemRemovedV1.name || event.type === mealPlanItemRemovedV2.name) {
    const { itemId } = payload;
    if (userId !== null) {
      await db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));
    } else if (familyId !== null) {
      await db.$transaction((tx) =>
        removeFamilyMealPlanItem(tx, { familyId, itemId, sourceVersion }),
      );
    }
    return;
  }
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
