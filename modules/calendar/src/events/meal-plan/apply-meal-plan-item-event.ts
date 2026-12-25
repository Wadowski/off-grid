// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemRemovedV1, mealPlanItemRemovedV2 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { removeMealPlanItemEvents } from "../../application/meal-plan-events/remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "../../application/meal-plan-events/sync-meal-plan-item-event.js";
import type { MealPlanItemEvent } from "../../types.js";

export const applyMealPlanItemEvent = async (
  db: ModuleDatabase,
  event: MealPlanItemEvent,
): Promise<void> => {
  const { userId, sourceVersion, payload } = event;
  if (userId === null) {
    return;
  }
  if (event.type === mealPlanItemRemovedV1.name || event.type === mealPlanItemRemovedV2.name) {
    await db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId: payload.itemId }));
    return;
  }
  await db.$transaction((tx) =>
    syncMealPlanItemEvent(tx, {
      userId,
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
    }),
  );
};
