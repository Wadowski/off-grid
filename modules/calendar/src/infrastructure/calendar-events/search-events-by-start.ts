// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCriteria, EventSearchPage } from "../../types.js";
import { eventSearchPageOfRows } from "./event-search-page-of-rows.js";
import { searchUpcomingEvents } from "./search-upcoming-events.js";

export const searchEventsByStart = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<EventSearchPage> => {
  const rows = await searchUpcomingEvents(tx, {
    title: criteria.title,
    endsAfter: criteria.endsAfter,
    after: criteria.after,
    take: criteria.limit + 1,
  });
  return eventSearchPageOfRows(tx, rows, criteria.limit, undefined);
};
