// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchWindow } from "../../types.js";
import type { CalendarEventRow } from "./event-record.js";
import { eventSearchAfterFilter } from "./event-search-after-filter.js";
import { eventSearchTitleFilter } from "./event-search-title-filter.js";

export const searchPastEvents = (
  tx: ModuleTransaction,
  window: EventSearchWindow,
): Promise<CalendarEventRow[]> =>
  tx.calendarEvent.findMany({
    where: {
      endsAt: { lte: window.endsAfter },
      ...eventSearchTitleFilter(window.title),
      ...eventSearchAfterFilter(window.after, "descending"),
    },
    orderBy: [{ startsAt: "desc" }, { eventId: "desc" }],
    take: window.take,
  });
