// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { END_BEFORE_START_REASON } from "./constants.js";
import {
  eventDateSchema,
  eventDescriptionSchema,
  eventInstantSchema,
  eventLocationSchema,
  eventTitleSchema,
} from "./calendar-event-fields-schema.js";
import { isValidDayWindow } from "./is-valid-day-window.js";
import { isValidEventWindow } from "./is-valid-event-window.js";
import { reminderOffsetsSchema } from "./reminder-offsets-schema.js";

export const calendarEventCommonFields = {
  location: eventLocationSchema.optional(),
  description: eventDescriptionSchema.optional(),
  reminderOffsetsMinutes: reminderOffsetsSchema.optional(),
};

export const timedEventWindowFields = {
  isAllDay: z.literal(false),
  startsAt: eventInstantSchema,
  endsAt: eventInstantSchema,
};

export const allDayEventWindowFields = {
  isAllDay: z.literal(true),
  startDate: eventDateSchema,
  endDate: eventDateSchema,
};

export const isTimedEventWindowValid = (value: {
  readonly startsAt: string;
  readonly endsAt: string;
}) => isValidEventWindow({ startsAt: new Date(value.startsAt), endsAt: new Date(value.endsAt) });

export const timedEventWindowIssue = {
  message: "The event must not end before it starts",
  path: ["endsAt"],
  params: { reason: END_BEFORE_START_REASON },
};

export const isAllDayEventWindowValid = (value: {
  readonly startDate: string;
  readonly endDate: string;
}) => isValidDayWindow({ startDate: value.startDate, endDate: value.endDate });

export const allDayEventWindowIssue = {
  message: "The event must not end before it starts",
  path: ["endDate"],
  params: { reason: END_BEFORE_START_REASON },
};

const timedEventRequestSchema = z
  .strictObject({
    ...calendarEventCommonFields,
    title: eventTitleSchema,
    ...timedEventWindowFields,
  })
  .refine(isTimedEventWindowValid, timedEventWindowIssue);

const allDayEventRequestSchema = z
  .strictObject({
    ...calendarEventCommonFields,
    title: eventTitleSchema,
    ...allDayEventWindowFields,
  })
  .refine(isAllDayEventWindowValid, allDayEventWindowIssue);

export const createCalendarEventRequestSchema = z.discriminatedUnion("isAllDay", [
  timedEventRequestSchema,
  allDayEventRequestSchema,
]);
