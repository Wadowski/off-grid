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

export const buildCreateCalendarEventRequestSchema = (
  titleSchema: z.ZodType<string | undefined>,
  extraFields: z.ZodRawShape,
) => {
  const commonFields = {
    ...extraFields,
    title: titleSchema,
    location: eventLocationSchema.optional(),
    description: eventDescriptionSchema.optional(),
    reminderOffsetsMinutes: reminderOffsetsSchema.optional(),
  };

  const timedEventRequestSchema = z
    .strictObject({
      ...commonFields,
      isAllDay: z.literal(false),
      startsAt: eventInstantSchema,
      endsAt: eventInstantSchema,
    })
    .refine(
      (value: { readonly startsAt: string; readonly endsAt: string }) =>
        isValidEventWindow({ startsAt: new Date(value.startsAt), endsAt: new Date(value.endsAt) }),
      {
        message: "The event must not end before it starts",
        path: ["endsAt"],
        params: { reason: END_BEFORE_START_REASON },
      },
    );

  const allDayEventRequestSchema = z
    .strictObject({
      ...commonFields,
      isAllDay: z.literal(true),
      startDate: eventDateSchema,
      endDate: eventDateSchema,
    })
    .refine(
      (value: { readonly startDate: string; readonly endDate: string }) =>
        isValidDayWindow({ startDate: value.startDate, endDate: value.endDate }),
      {
        message: "The event must not end before it starts",
        path: ["endDate"],
        params: { reason: END_BEFORE_START_REASON },
      },
    );

  return z.discriminatedUnion("isAllDay", [timedEventRequestSchema, allDayEventRequestSchema]);
};

export const createCalendarEventRequestSchema = buildCreateCalendarEventRequestSchema(
  eventTitleSchema,
  {},
);
