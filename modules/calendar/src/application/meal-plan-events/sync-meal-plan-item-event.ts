// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { zonedLocalToInstant } from "@offgrid/contracts";
import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { slotStartingAt } from "../../domain/scheduling/slot-starting-at.js";
import { DEFAULT_TIME_ZONE } from "../../domain/time-zone.js";
import { MEAL_PLAN_MEAL_SUB_KEY, MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { MEAL_PLAN_MODULE } from "../../domain/meal-plan-calendar.js";
import { findEvent } from "../../infrastructure/calendar-events/find-event.js";
import { insertEvent } from "../../infrastructure/calendar-events/insert-event.js";
import { updateEventForSource } from "../../infrastructure/calendar-events/update-event-for-source.js";
import { findManagedCalendarId } from "../../infrastructure/calendars/find-managed-calendar.js";
import { findSourceLink } from "../../infrastructure/source-links/find-source-links.js";
import { lockSourceLinks } from "../../infrastructure/source-links/lock-source-links.js";
import { writeSourceLink } from "../../infrastructure/source-links/write-source-link.js";
import { findTimeZone } from "../../infrastructure/time-zones/find-time-zone.js";
import { mealPlanEventTitle } from "../../domain/meal-plan-event-title.js";
import type { MealPlanItemEventInput } from "../../types.js";
import { effectiveSlot } from "./effective-slot.js";
import { syncMealPlanPrepEvents } from "./sync-meal-plan-prep-events.js";

export const syncMealPlanItemEvent = async (
  tx: ModuleTransaction,
  input: MealPlanItemEventInput,
  now: Date = new Date(),
): Promise<void> => {
  await withUserContext(tx, input.userId);
  const calendarId = await findManagedCalendarId(tx, input.userId, MEAL_PLAN_MODULE);
  if (calendarId === null) {
    return;
  }
  const key = {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: input.itemId,
    subKey: MEAL_PLAN_MEAL_SUB_KEY,
    userId: input.userId,
  };
  await lockSourceLinks(tx, {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: input.itemId,
    userId: input.userId,
  });
  const existing = await findSourceLink(tx, key);
  if (existing !== null && existing.sourceVersion >= input.sourceVersion) {
    return;
  }
  const timeZone = (await findTimeZone(tx, input.userId)) ?? DEFAULT_TIME_ZONE;
  const plannedStartsAt = zonedLocalToInstant(input.date, input.startTime, timeZone);
  if (plannedStartsAt === undefined) {
    throw new Error("Meal plan item has an invalid date or start time.");
  }
  const { startsAt, endsAt } = effectiveSlot(
    existing,
    slotStartingAt(plannedStartsAt, input.durationMinutes),
  );
  const title = mealPlanEventTitle(input.foodType, input.title);

  const current = existing === null ? null : await findEvent(tx, existing.eventId);
  let eventId: string;
  if (current === null) {
    eventId = randomUUID();
    await insertEvent(tx, {
      eventId,
      calendarId,
      familyId: undefined,
      userId: input.userId,
      title,
      location: null,
      description: null,
      isAllDay: false,
      startsAt,
      endsAt,
    });
  } else {
    eventId = current.eventId;
    await updateEventForSource(tx, { eventId, title, startsAt, endsAt });
  }

  await writeSourceLink(tx, {
    ...key,
    eventId,
    calendarId,
    title,
    startsAt,
    endsAt,
    sourceVersion: input.sourceVersion,
    timeOverridden: existing?.timeOverridden ?? false,
    plannedDate: input.date,
  });

  if (input.prep !== undefined) {
    await syncMealPlanPrepEvents(
      tx,
      {
        userId: input.userId,
        calendarId,
        itemId: input.itemId,
        sourceVersion: input.sourceVersion,
        foodType: input.foodType,
        mealTitle: input.title,
        mealStartsAt: plannedStartsAt,
        plannedDate: input.date,
        mealVersionId: input.prep.mealVersionId,
        timeZone,
        now,
      },
      input.prep.steps,
    );
  }
};
