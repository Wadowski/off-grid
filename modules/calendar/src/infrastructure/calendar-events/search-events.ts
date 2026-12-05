// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { CalendarViewEventRecord, EventSearchCriteria } from "../../types.js";
import { escapeLikePattern } from "../../domain/escape-like-pattern.js";
import { toEventRecord } from "./event-record.js";

export const searchEvents = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<CalendarViewEventRecord[]> => {
  const rows = await tx.calendarEvent.findMany({
    where: {
      endsAt: { gt: criteria.endsAfter },
      ...(criteria.title === undefined
        ? {}
        : { title: { contains: escapeLikePattern(criteria.title), mode: "insensitive" as const } }),
      ...(criteria.after === undefined
        ? {}
        : {
            OR: [
              { startsAt: { gt: criteria.after.startsAt } },
              { startsAt: criteria.after.startsAt, eventId: { gt: criteria.after.eventId } },
            ],
          }),
    },
    orderBy: [{ startsAt: "asc" }, { eventId: "asc" }],
    take: criteria.take,
  });
  const calendarIds = [...new Set(rows.map((row) => row.calendarId))];
  const calendars = await tx.calendar.findMany({ where: { calendarId: { in: calendarIds } } });
  const calendarById = new Map(calendars.map((calendar) => [calendar.calendarId, calendar]));
  return rows.flatMap((row) => {
    const calendar = calendarById.get(row.calendarId);
    if (calendar === undefined) {
      return [];
    }
    return [{ ...toEventRecord(row), calendarName: calendar.name, calendarColor: calendar.color }];
  });
};
