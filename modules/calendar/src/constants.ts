// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  mealPlanItemCreatedV1,
  mealPlanItemRemovedV1,
  mealPlanItemUpdatedV1,
} from "@offgrid/contracts";

export const SLEEP_WINDOW_STARTS_AT = "22:00";

export const SLEEP_WINDOW_ENDS_AT = "07:00";

export const DEFAULT_PREP_DURATION_MINUTES = 15;

export const OVERDUE_PREP_TITLE_PREFIX = "Start now: ";

export const PREP_SUB_KEY_PREFIX = "prep:";

export const MINUTE_MS = 60_000;

export const SOURCE_AUDIENCE_FIELDS = {
  sourceType: true,
  sourceId: true,
  familyId: true,
  userIds: true,
  sourceVersion: true,
  isRemoved: true,
} as const;

export const MEAL_PLAN_SUBSCRIBER = "calendar-meal-plan-events-from-items";

export const RETIRED_MEAL_PLAN_SUBSCRIBERS = [
  { name: "calendar-meal-plan-event-from-item-created", event: mealPlanItemCreatedV1 },
  { name: "calendar-meal-plan-event-from-item-updated", event: mealPlanItemUpdatedV1 },
  { name: "calendar-meal-plan-event-removed-from-item", event: mealPlanItemRemovedV1 },
] as const;

export const EVENT_WINDOW_MESSAGE = "The event must not end before it starts";

export const MEAL_PLAN_ALL_DAY_MESSAGE = "An event of the meal plan cannot be an all-day event";
