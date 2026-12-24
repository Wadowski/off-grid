// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar } from "../../calendars/types.js";
import type { EditingEvent } from "./types.js";

export const toPickerCalendars = (
  calendars: readonly Calendar[],
  editing: EditingEvent | undefined,
): Calendar[] =>
  calendars.filter(
    (calendar) =>
      calendar.id === editing?.initialValues.calendarId ||
      (editing?.isMealPlanEvent !== true && calendar.managedByModule === null),
  );
