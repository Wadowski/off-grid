// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCriteria, EventSearchPage } from "../../types.js";
import { eventSearchAfterFilter } from "./event-search-after-filter.js";
import { eventSearchPageOfRows } from "./event-search-page-of-rows.js";
import { eventSearchTitleFilter } from "./event-search-title-filter.js";

export const searchEventsByStart = async (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<EventSearchPage> => {
  const rows = await tx.calendarEvent.findMany({
    where: {
      endsAt: { gt: criteria.endsAfter },
      ...eventSearchTitleFilter(criteria.title),
      ...eventSearchAfterFilter(criteria.after, "ascending"),
    },
    orderBy: [{ startsAt: "asc" }, { eventId: "asc" }],
    take: criteria.limit + 1,
  });
  return eventSearchPageOfRows(tx, rows, criteria.limit, undefined);
};
