// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewEventView } from "../../application/views/calendar-view-event-view.js";

export const toCalendarViewEvent = (view: CalendarViewEventView) => ({
  id: view.eventId,
  calendarId: view.calendarId,
  calendarName: view.calendarName,
  calendarColor: view.calendarColor,
  title: view.title,
  location: view.location,
  description: view.description,
  isAllDay: view.isAllDay,
  startsAt: view.startsAt.toISOString(),
  endsAt: view.endsAt.toISOString(),
  startDate: view.startDate,
  endDate: view.endDate,
  readOnly: view.readOnly,
});
