// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventSearchCursor, EventSearchPhase } from "../../types.js";
import type { CalendarEventRow } from "./event-record.js";

export const eventSearchCursorOfRow = (
  row: CalendarEventRow,
  phase: EventSearchPhase | undefined,
): EventSearchCursor => ({
  ...(phase === undefined ? {} : { phase }),
  startsAt: row.startsAt,
  eventId: row.eventId,
});
