// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCursor, EventSearchCriteria, EventSearchPage } from "../../types.js";
import type { CalendarEventRow } from "./event-record.js";
import { eventSearchCursorOfRow } from "./event-search-cursor-of-row.js";
import { loadCalendarEventRecords } from "./load-calendar-event-records.js";
import { searchPastEvents } from "./search-past-events.js";

const resumeCursorAfterUpcoming = (
  upcomingRows: readonly CalendarEventRow[],
  pastPage: readonly CalendarEventRow[],
  hasMorePast: boolean,
): EventSearchCursor | null => {
  if (!hasMorePast) {
    return null;
  }
  const lastPast = pastPage.at(-1);
  if (lastPast !== undefined) {
    return eventSearchCursorOfRow(lastPast, "past");
  }
  const lastUpcoming = upcomingRows.at(-1);
  return lastUpcoming === undefined ? null : eventSearchCursorOfRow(lastUpcoming, "upcoming");
};

export const searchEventsAcrossBoundary = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
  upcomingRows: readonly CalendarEventRow[],
): Promise<EventSearchPage> => {
  const remaining = criteria.limit - upcomingRows.length;
  const pastRows = await searchPastEvents(tx, {
    title: criteria.title,
    endsAfter: criteria.endsAfter,
    after: undefined,
    take: remaining + 1,
  });
  const pastPage = pastRows.slice(0, remaining);
  return {
    records: await loadCalendarEventRecords(tx, [...upcomingRows, ...pastPage]),
    next: resumeCursorAfterUpcoming(upcomingRows, pastPage, pastRows.length > remaining),
  };
};
