// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sortByStart, splitAllDay } from "./events-by-calendar.js";

export const orderAllDayFirst = <
  Event extends { readonly isAllDay: boolean; readonly startsAt: string },
>(
  events: readonly Event[],
): readonly Event[] => {
  const { allDay, timed } = splitAllDay(events);
  return [...allDay, ...sortByStart(timed)];
};
