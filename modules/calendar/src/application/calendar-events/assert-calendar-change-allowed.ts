// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SourceLinkRecord } from "../../infrastructure/source-links/index.js";
import type { CalendarEventRecord, CalendarRecord } from "../../types.js";
import { SystemCalendarEventError } from "../errors/system-calendar-event-error.js";

export const assertCalendarChangeAllowed = (
  link: SourceLinkRecord | null,
  current: CalendarEventRecord,
  target: CalendarRecord,
): void => {
  if (target.calendarId === current.calendarId) {
    return;
  }
  if (target.calendarId === link?.calendarId) {
    return;
  }
  if (link !== null) {
    throw new SystemCalendarEventError("An event of the meal plan cannot move to another calendar");
  }
  if (target.managedByModule !== null) {
    throw new SystemCalendarEventError("Events cannot move into a calendar the system manages");
  }
};
