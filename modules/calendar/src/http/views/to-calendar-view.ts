// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewResult } from "../../application/views/list-calendar-view.js";
import { toCalendarViewEvent } from "./to-calendar-view-event.js";

export const toCalendarView = (result: CalendarViewResult) => ({
  view: result.view,
  startDate: result.startDate,
  endDate: result.endDate,
  days: result.days.map((day) => ({
    date: day.date,
    events: day.events.map(toCalendarViewEvent),
  })),
});
