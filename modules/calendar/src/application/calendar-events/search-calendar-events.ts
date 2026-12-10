// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarColorSchema } from "@offgrid/contracts";
import { withUserContext, type ModuleDatabase } from "@offgrid/db";
import { localDate, localMidnight } from "../../domain/all-day-bounds.js";
import { encodeEventSearchCursor } from "../../domain/encode-event-search-cursor.js";
import { DEFAULT_TIME_ZONE } from "../../domain/time-zone.js";
import { searchEvents } from "../../infrastructure/calendar-events/search-events.js";
import { findTimeZone } from "../../infrastructure/time-zones/find-time-zone.js";
import type { EventSearchCursor, EventSearchOrder } from "../../types.js";
import { findReadOnlyEventIds } from "../event-guests/find-read-only-event-ids.js";
import { toEventView } from "./event-view.js";

export const searchCalendarEvents = (
  db: ModuleDatabase,
  userId: string,
  input: {
    readonly query: string | undefined;
    readonly from: string | undefined;
    readonly limit: number;
    readonly cursor: EventSearchCursor | undefined;
    readonly order: EventSearchOrder;
  },
) =>
  db.$transaction(async (tx) => {
    await withUserContext(tx, userId);
    const timeZone = (await findTimeZone(tx, userId)) ?? DEFAULT_TIME_ZONE;
    const fromDate = input.from ?? localDate(new Date(), timeZone);
    const { records, next } = await searchEvents(tx, {
      title: input.query === undefined || input.query === "" ? undefined : input.query,
      endsAfter: localMidnight(fromDate, timeZone),
      after: input.cursor,
      limit: input.limit,
      order: input.order,
    });
    const readOnlyEventIds = await findReadOnlyEventIds(tx, { guestUserId: userId, records });
    return {
      events: records.map((record) => ({
        ...toEventView(record, timeZone, readOnlyEventIds.has(record.eventId)),
        calendarName: record.calendarName,
        calendarColor: calendarColorSchema.parse(record.calendarColor),
      })),
      nextCursor: next === null ? null : encodeEventSearchCursor(next),
    };
  });
