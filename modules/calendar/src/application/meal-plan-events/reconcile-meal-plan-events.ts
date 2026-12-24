// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { PREP_SUB_KEY_PREFIX } from "../../constants.js";
import { MEAL_PLAN_MODULE } from "../../domain/meal-plan-calendar.js";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { insertEvent } from "../../infrastructure/calendar-events/insert-event.js";
import { findEventIds } from "../../infrastructure/calendar-events/find-event-ids.js";
import { findManagedCalendarId } from "../../infrastructure/calendars/find-managed-calendar.js";
import { findSourceLinksOfUser } from "../../infrastructure/source-links/find-source-links.js";
import { lockSourceLinks } from "../../infrastructure/source-links/lock-source-links.js";
import { insertStartReminder } from "../../infrastructure/reminders/insert-start-reminder.js";
import { writeSourceLink } from "../../infrastructure/source-links/write-source-link.js";

export const reconcileMealPlanEvents = async (
  tx: ModuleTransaction,
  userId: string,
  now: Date = new Date(),
): Promise<number> => {
  await withUserContext(tx, userId);
  const calendarId = await findManagedCalendarId(tx, userId, MEAL_PLAN_MODULE);
  if (calendarId === null) {
    return 0;
  }
  await lockSourceLinks(tx, { sourceType: MEAL_PLAN_SOURCE_TYPE, userId });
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
    if (link.subKey.startsWith(PREP_SUB_KEY_PREFIX)) {
      await insertStartReminder(
        tx,
        { eventId, userId, startsAt: link.startsAt },
        link.startsAt <= now ? now : null,
      );
    }
    await writeSourceLink(tx, { ...link, eventId, calendarId });
    recreated += 1;
  }
  return recreated;
};
