// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCriteria, EventSearchPage } from "../../types.js";
import { eventSearchPageOfRows } from "./event-search-page-of-rows.js";
import { searchEventsAcrossBoundary } from "./search-events-across-boundary.js";
import { searchPastEvents } from "./search-past-events.js";
import { searchUpcomingEvents } from "./search-upcoming-events.js";

export const searchEventsBySearchOrder = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<EventSearchPage> => {
  const { title, endsAfter, limit, after } = criteria;
  if (after?.phase === "past") {
    const pastRows = await searchPastEvents(tx, { title, endsAfter, after, take: limit + 1 });
    return eventSearchPageOfRows(tx, pastRows, limit, "past");
  }
  const upcomingRows = await searchUpcomingEvents(tx, {
    title,
    endsAfter,
    after: after?.phase === "upcoming" ? after : undefined,
    take: limit + 1,
  });
  if (upcomingRows.length > limit) {
    return eventSearchPageOfRows(tx, upcomingRows, limit, "upcoming");
  }
  return searchEventsAcrossBoundary(tx, criteria, upcomingRows);
};
