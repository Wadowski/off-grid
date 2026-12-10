// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { CalendarViewEventRecord } from "../../types.js";
import { toEventRecord, type CalendarEventRow } from "./event-record.js";

export const loadCalendarEventRecords = async (
  tx: ModuleTransaction,
  rows: readonly CalendarEventRow[],
): Promise<CalendarViewEventRecord[]> => {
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
