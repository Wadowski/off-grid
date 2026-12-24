// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toWritableCalendars } from "../../calendars/to-writable-calendars.js";
import type { Calendar } from "../../calendars/types.js";
import type { EditingEvent } from "./types.js";

export const toPickerCalendars = (
  calendars: readonly Calendar[],
  editing: EditingEvent | undefined,
): Calendar[] => {
  const writable = editing?.isMealPlanEvent === true ? [] : toWritableCalendars(calendars);
  return calendars.filter(
    (calendar) => calendar.id === editing?.initialValues.calendarId || writable.includes(calendar),
  );
};
