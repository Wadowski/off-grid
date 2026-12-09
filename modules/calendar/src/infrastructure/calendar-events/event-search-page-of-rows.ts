// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchPage, EventSearchPhase } from "../../types.js";
import type { CalendarEventRow } from "./event-record.js";
import { eventSearchCursorOfRow } from "./event-search-cursor-of-row.js";
import { loadCalendarEventRecords } from "./load-calendar-event-records.js";

export const eventSearchPageOfRows = async (
  tx: ModuleTransaction,
  rows: readonly CalendarEventRow[],
  limit: number,
  phase: EventSearchPhase | undefined,
): Promise<EventSearchPage> => {
  const pageRows = rows.slice(0, limit);
  const last = pageRows.at(-1);
  return {
    records: await loadCalendarEventRecords(tx, pageRows),
    next:
      rows.length > limit && last !== undefined ? eventSearchCursorOfRow(last, phase) : null,
  };
};
