// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleDatabase } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { claimDueReminders } from "../../infrastructure/reminders/claim-due-reminders.js";
import { findSourceLinkOfEvent } from "../../infrastructure/source-links/find-source-link-of-event.js";
import { publishCalendarMealPlanReminderDue } from "../../events/event-reminders/publish-calendar-meal-plan-reminder-due.js";
import { publishCalendarReminderDue } from "../../events/event-reminders/publish-calendar-reminder-due.js";

interface ReminderTickOptions {
  readonly now: Date;
  readonly batch: number;
}

export const runReminderTick = (
  db: ModuleDatabase,
  options: ReminderTickOptions,
): Promise<number> =>
  db.$transaction(async (tx) => {
    const claimed = await claimDueReminders(tx, options.now, options.batch);
    for (const reminder of claimed) {
      await withUserContext(tx, reminder.userId);
      const link = await findSourceLinkOfEvent(tx, reminder.eventId);
      const publishDue =
        link?.sourceType === MEAL_PLAN_SOURCE_TYPE
          ? publishCalendarMealPlanReminderDue
          : publishCalendarReminderDue;
      await publishDue(tx, { eventId: reminder.eventId, userId: reminder.userId });
    }
    return claimed.length;
  });
