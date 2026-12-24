// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sortByStart, splitAllDay } from "./events-by-calendar.js";
import type { CalendarViewEvent } from "./use-calendar-view.js";

export const nextUpOf = (
  events: readonly CalendarViewEvent[],
  date: string,
  todayDate: string,
  now: Date,
): CalendarViewEvent | undefined => {
  const timed = sortByStart(splitAllDay(events).timed);
  return date === todayDate
    ? timed.find((event) => new Date(event.endsAt).getTime() > now.getTime())
    : timed[0];
};
