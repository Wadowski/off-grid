// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { registerDefaultCalendarSubscribers } from "./events/default-calendar/register-default-calendar-subscribers.js";
import { registerFamilyCalendarSubscribers } from "./events/default-calendar/register-family-calendar-subscribers.js";
import { registerMealPlanSubscribers } from "./events/meal-plan/register-meal-plan-subscribers.js";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerCalendarRoutes } from "./http/register-calendar-routes.js";
import { createMealPlanReconcileWorker } from "./workers/meal-plan-reconcile/create-meal-plan-reconcile-worker.js";
import { createReminderDispatchWorker } from "./workers/reminder-dispatch/create-reminder-dispatch-worker.js";
import type { CalendarSubscriberContext, CalendarWorkerContext } from "./types.js";

const REMINDER_POLL_INTERVAL_MS = 30_000;
const MEAL_PLAN_RECONCILE_INTERVAL_MS = 24 * 60 * 60 * 1000;

export const calendarModule = {
  name: "calendar",
  registerRoutes: registerCalendarRoutes,
  registerSubscribers: (context: CalendarSubscriberContext) => {
    registerDefaultCalendarSubscribers(context);
    registerFamilyCalendarSubscribers(context);
    registerFamilyMembershipSubscribers(context);
    registerMealPlanSubscribers(context);
  },
  workers: (context: CalendarWorkerContext) => [
    createReminderDispatchWorker({
      db: context.db,
      logger: context.logger,
      now: () => new Date(),
      intervalMs: REMINDER_POLL_INTERVAL_MS,
    }),
    createMealPlanReconcileWorker({
      db: context.db,
      logger: context.logger,
      intervalMs: MEAL_PLAN_RECONCILE_INTERVAL_MS,
    }),
  ],
};
