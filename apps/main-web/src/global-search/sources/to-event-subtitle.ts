// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatEventWhen } from "./format-event-when.js";
import type { CalendarEventHit, SearchSubtitle } from "../types.js";

export const toEventSubtitle = (event: CalendarEventHit): SearchSubtitle => ({
  kind: "text",
  value: [formatEventWhen(event), event.calendarName].filter(Boolean).join(" · "),
});
