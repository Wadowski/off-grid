// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  mealPlanItemCreatedV1,
  mealPlanItemCreatedV2,
  mealPlanItemCreatedV3,
  mealPlanItemRemovedV1,
  mealPlanItemRemovedV2,
  mealPlanItemUpdatedV1,
  mealPlanItemUpdatedV2,
  mealPlanItemUpdatedV3,
} from "@offgrid/contracts";
import { MEAL_PLAN_SUBSCRIBER } from "../../constants.js";
import type { CalendarSubscriberContext } from "../../types.js";
import { applyMealPlanItemEvent } from "./apply-meal-plan-item-event.js";
import { registerRetiredMealPlanSubscribers } from "./register-retired-meal-plan-subscribers.js";

export const registerMealPlanSubscribers = (context: CalendarSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: MEAL_PLAN_SUBSCRIBER,
    events: [
      mealPlanItemCreatedV1,
      mealPlanItemUpdatedV1,
      mealPlanItemCreatedV2,
      mealPlanItemUpdatedV2,
      mealPlanItemRemovedV1,
      mealPlanItemCreatedV3,
      mealPlanItemUpdatedV3,
      mealPlanItemRemovedV2,
    ],
    runAs: "calendar",
    handler: (event) => applyMealPlanItemEvent(context.db, event),
  });
  registerRetiredMealPlanSubscribers(context);
};
