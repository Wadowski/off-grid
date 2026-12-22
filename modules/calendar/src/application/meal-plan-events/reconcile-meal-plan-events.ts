// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import { withUserContext } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { insertEvent } from "../../infrastructure/calendar-events/insert-event.js";
import { findEventIds } from "../../infrastructure/calendar-events/find-event-ids.js";
import { findManagedCalendarId } from "../../infrastructure/calendars/find-managed-calendar.js";
import { findSourceLinksOfUser } from "../../infrastructure/source-links/find-source-links.js";
import { writeSourceLink } from "../../infrastructure/source-links/write-source-link.js";

// Recreates a meal event that the user deleted, from the state the link kept. Returns how many
// events were recreated. Links whose planned meal is gone are removed by the item removal event,
// so they are not handled here.
export const reconcileMealPlanEvents = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<number> => {
  const roleBefore = await tx.$queryRaw<
    Array<Record<string, unknown>>
  >`SELECT current_user::text AS cu, session_user::text AS su, (SELECT count(*)::int FROM calendar.calendar) AS visible_before, current_setting('app.user_id', true) AS app_before`;
  console.error("MEALDIAG-ROLE-BEFORE", JSON.stringify(roleBefore));
  await withUserContext(tx, userId);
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
    const diag = await tx.$queryRaw<Array<Record<string, unknown>>>`
      SELECT current_setting('app.user_id', true) AS app_user,
             ${link.userId}::text AS link_user,
             ${link.calendarId}::text AS link_calendar,
             calendar.caller_can_write_calendar(${link.calendarId}::uuid) AS can_write,
             (SELECT count(*)::int FROM calendar.calendar c WHERE c.calendar_id = ${link.calendarId}::uuid) AS calendar_rows`;
    const visible = await tx.$queryRaw<Array<Record<string, unknown>>>`
      SELECT c.calendar_id::text AS id, c.user_id::text AS owner, c.managed_by_module AS managed
      FROM calendar.calendar c`;
    const managedNow = await findManagedCalendarId(tx, userId, "food");
    console.error(
      "MEALDIAG",
      JSON.stringify({ diag, visible, managedNow, linkCount: links.length }),
    );
    const eventId = randomUUID();
    await insertEvent(tx, {
      eventId,
      calendarId: link.calendarId,
      familyId: undefined,
      userId: link.userId,
      title: link.title,
      location: null,
      description: null,
      isAllDay: false,
      startsAt: link.startsAt,
      endsAt: link.endsAt,
    });
    await writeSourceLink(tx, { ...link, eventId });
    recreated += 1;
  }
  return recreated;
};
