// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import {
  allDayEventWindowFields,
  allDayEventWindowIssue,
  calendarEventCommonFields,
  isAllDayEventWindowValid,
  isTimedEventWindowValid,
  timedEventWindowFields,
  timedEventWindowIssue,
} from "./create-calendar-event-request-schema.js";
import { calendarIdSchema } from "./calendar-id-schema.js";
import { eventTitleSchema } from "./calendar-event-fields-schema.js";

const listCalendarEventCommonFields = {
  ...calendarEventCommonFields,
  calendarId: calendarIdSchema,
  title: eventTitleSchema.optional(),
};

const timedListCalendarEventRequestSchema = z
  .strictObject({ ...listCalendarEventCommonFields, ...timedEventWindowFields })
  .refine(isTimedEventWindowValid, timedEventWindowIssue);

const allDayListCalendarEventRequestSchema = z
  .strictObject({ ...listCalendarEventCommonFields, ...allDayEventWindowFields })
  .refine(isAllDayEventWindowValid, allDayEventWindowIssue);

export const createListCalendarEventRequestSchema = z.discriminatedUnion("isAllDay", [
  timedListCalendarEventRequestSchema,
  allDayListCalendarEventRequestSchema,
]);
