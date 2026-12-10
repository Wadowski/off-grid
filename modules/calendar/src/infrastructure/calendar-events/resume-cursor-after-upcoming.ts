// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventSearchCursor } from "../../types.js";
import type { CalendarEventRow } from "./event-record.js";
import { eventSearchCursorOfRow } from "./event-search-cursor-of-row.js";

export const resumeCursorAfterUpcoming = (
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
