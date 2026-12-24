// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  mealPlanItemCreatedV1,
  mealPlanItemCreatedV2,
  mealPlanItemRemovedV1,
  mealPlanItemUpdatedV1,
  mealPlanItemUpdatedV2,
} from "@offgrid/contracts";
import { removeMealPlanItemEvents } from "../../application/meal-plan-events/remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "../../application/meal-plan-events/sync-meal-plan-item-event.js";
import type { CalendarSubscriberContext } from "../../types.js";

export const registerMealPlanSubscribers = (context: CalendarSubscriberContext): void => {
  for (const [name, event] of [
    ["calendar-meal-plan-event-from-item-created", mealPlanItemCreatedV1],
    ["calendar-meal-plan-event-from-item-updated", mealPlanItemUpdatedV1],
    ["calendar-meal-plan-events-from-item-created-v2", mealPlanItemCreatedV2],
    ["calendar-meal-plan-events-from-item-updated-v2", mealPlanItemUpdatedV2],
  ] as const) {
    context.eventBus.subscribe({
      name,
      event,
      runAs: "calendar",
      handler: async (delivery) => {
        const userId = delivery.userId;
        if (userId === null) {
          return;
        }
        await context.db.$transaction((tx) =>
          syncMealPlanItemEvent(tx, {
            userId,
            sourceVersion: delivery.sourceVersion,
            itemId: delivery.payload.itemId,
            date: delivery.payload.date,
            foodType: delivery.payload.foodType,
            startTime: delivery.payload.startTime,
            durationMinutes: delivery.payload.durationMinutes,
            title: delivery.payload.title,
            prep:
              "prepSteps" in delivery.payload
                ? {
                    mealVersionId: delivery.payload.mealVersionId,
                    steps: delivery.payload.prepSteps,
                  }
                : undefined,
          }),
        );
      },
    });
  }
  context.eventBus.subscribe({
    name: "calendar-meal-plan-event-removed-from-item",
    event: mealPlanItemRemovedV1,
    runAs: "calendar",
    handler: async (delivery) => {
      const userId = delivery.userId;
      if (userId === null) {
        return;
      }
      await context.db.$transaction((tx) =>
        removeMealPlanItemEvents(tx, { userId, itemId: delivery.payload.itemId }),
      );
    },
  });
};
