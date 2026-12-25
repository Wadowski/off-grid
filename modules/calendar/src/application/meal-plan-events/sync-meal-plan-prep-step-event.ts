// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { MealPlanItemPrepStep } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import {
  DEFAULT_PREP_DURATION_MINUTES,
  MINUTE_MS,
  OVERDUE_PREP_TITLE_PREFIX,
} from "../../constants.js";
import { mealPlanPrepTitle } from "../../domain/meal-plan-prep-title.js";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { applySleepWindow } from "../../domain/scheduling/apply-sleep-window.js";
import { findEvent } from "../../infrastructure/calendar-events/find-event.js";
import { insertEvent } from "../../infrastructure/calendar-events/insert-event.js";
import { updateEventForSource } from "../../infrastructure/calendar-events/update-event-for-source.js";
import { insertStartReminder } from "../../infrastructure/reminders/insert-start-reminder.js";
import { rescheduleOwnReminders } from "../../infrastructure/reminders/reschedule-own-reminders.js";
import type { SourceLinkRecord } from "../../infrastructure/source-links/index.js";
import { writeSourceLink } from "../../infrastructure/source-links/write-source-link.js";
import type { MealPlanPrepContext } from "../../types.js";
import { effectiveSlot } from "./effective-slot.js";
import { mealPlanPrepSubKey } from "./meal-plan-prep-sub-key.js";

export const syncMealPlanPrepStepEvent = async (
  tx: ModuleTransaction,
  context: MealPlanPrepContext,
  step: MealPlanItemPrepStep,
  link: SourceLinkRecord | undefined,
): Promise<void> => {
  const { userId, calendarId, now } = context;
  const rawStart = new Date(context.mealStartsAt.getTime() - step.leadTimeMinutes * MINUTE_MS);
  const { startsAt, endsAt } = effectiveSlot(
    link,
    applySleepWindow(
      rawStart,
      step.durationMinutes || DEFAULT_PREP_DURATION_MINUTES,
      context.timeZone,
    ),
  );
  const isOverridden = link?.timeOverridden === true;
  const current = link === undefined ? null : await findEvent(tx, link.eventId);
  const isNewStart = !isOverridden && link?.startsAt.getTime() !== startsAt.getTime();
  const isEventOffStart = current !== null && current.startsAt.getTime() !== startsAt.getTime();
  const hasStartPassed = startsAt <= now;
  const title = mealPlanPrepTitle({
    prepLabel: step.label,
    foodType: context.foodType,
    mealTitle: context.mealTitle,
    isOverdue: isNewStart
      ? hasStartPassed
      : link?.title.startsWith(OVERDUE_PREP_TITLE_PREFIX) === true &&
        (!isOverridden || hasStartPassed),
  });
  const eventId = current?.eventId ?? randomUUID();

  if (current === null) {
    await insertEvent(tx, {
      eventId,
      calendarId,
      familyId: undefined,
      userId,
      title,
      location: null,
      description: null,
      isAllDay: false,
      startsAt,
      endsAt,
    });
    await insertStartReminder(
      tx,
      { eventId, userId, startsAt },
      !isNewStart && hasStartPassed ? now : null,
    );
  } else if (
    isEventOffStart ||
    current.title !== title ||
    current.endsAt.getTime() !== endsAt.getTime()
  ) {
    await updateEventForSource(tx, { eventId, title, startsAt, endsAt });
    if (isEventOffStart) {
      await rescheduleOwnReminders(
        tx,
        { eventId, userId, startsAt },
        { now, notifyPastStart: isNewStart },
      );
    }
  }

  await writeSourceLink(tx, {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: context.itemId,
    subKey: mealPlanPrepSubKey(context.mealVersionId, step.position),
    userId,
    eventId,
    calendarId,
    title,
    startsAt,
    endsAt,
    sourceVersion: context.sourceVersion,
    timeOverridden: isOverridden,
    plannedDate: context.plannedDate,
  });
};
