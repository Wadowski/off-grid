// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCriteria, EventSearchPage } from "../../types.js";
import { escapeLikePattern } from "../../domain/escape-like-pattern.js";
import { toEventRecord } from "./event-record.js";

export const searchEvents = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<EventSearchPage> => {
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
    take: criteria.limit + 1,
  });
  const pageRows = rows.slice(0, criteria.limit);
  const last = pageRows.at(-1);
  const calendarIds = [...new Set(pageRows.map((row) => row.calendarId))];
  const calendars = await tx.calendar.findMany({ where: { calendarId: { in: calendarIds } } });
  const calendarById = new Map(calendars.map((calendar) => [calendar.calendarId, calendar]));
  const records = pageRows.flatMap((row) => {
    const calendar = calendarById.get(row.calendarId);
    if (calendar === undefined) {
      return [];
    }
    return [{ ...toEventRecord(row), calendarName: calendar.name, calendarColor: calendar.color }];
  });
  return {
    records,
    next:
      rows.length > criteria.limit && last !== undefined
        ? { startsAt: last.startsAt, eventId: last.eventId }
        : null,
  };
};
