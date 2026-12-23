// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_MODULE } from "../../domain/meal-plan-calendar.js";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { insertEvent } from "../../infrastructure/calendar-events/insert-event.js";
import { findEventIds } from "../../infrastructure/calendar-events/find-event-ids.js";
import { findManagedCalendarId } from "../../infrastructure/calendars/find-managed-calendar.js";
import { findSourceLinksOfUser } from "../../infrastructure/source-links/find-source-links.js";
import { writeSourceLink } from "../../infrastructure/source-links/write-source-link.js";

// Recreates a meal event the user deleted, in the user's current Meal plan calendar. Returns how
// many events were recreated. A user without that calendar gets nothing: there is nowhere to put
// the event. Links whose planned meal is gone are removed by the item removal event, so they are
// not handled here.
export const reconcileMealPlanEvents = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<number> => {
  await withUserContext(tx, userId);
  const calendarId = await findManagedCalendarId(tx, userId, MEAL_PLAN_MODULE);
  if (calendarId === null) {
    return 0;
  }
  const links = await findSourceLinksOfUser(tx, { sourceType: MEAL_PLAN_SOURCE_TYPE, userId });
  const existingIds = new Set(
    await findEventIds(
      tx,
      links.map((link) => link.eventId),
    ),
  );
  let recreated = 0;
  for (const link of links) {
    if (existingIds.has(link.eventId)) {
      continue;
    }
    const eventId = randomUUID();
    await insertEvent(tx, {
      eventId,
      calendarId,
      familyId: undefined,
      userId,
      title: link.title,
      location: null,
      description: null,
      isAllDay: false,
      startsAt: link.startsAt,
      endsAt: link.endsAt,
    });
    await writeSourceLink(tx, { ...link, eventId, calendarId });
    recreated += 1;
  }
  return recreated;
};
