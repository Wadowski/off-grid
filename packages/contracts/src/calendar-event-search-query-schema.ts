// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { eventDateSchema } from "./calendar-event-fields-schema.js";

const CALENDAR_EVENT_SEARCH_DEFAULT_LIMIT = 25;
const CALENDAR_EVENT_SEARCH_MAX_LIMIT = 50;
const CALENDAR_EVENT_SEARCH_MAX_QUERY_LENGTH = 200;

export const calendarEventSearchQuerySchema = z.object({
  query: z.string().trim().max(CALENDAR_EVENT_SEARCH_MAX_QUERY_LENGTH).optional(),
  from: eventDateSchema.optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(CALENDAR_EVENT_SEARCH_MAX_LIMIT)
    .default(CALENDAR_EVENT_SEARCH_DEFAULT_LIMIT),
  order: z.enum(["start", "search"]).default("start"),
  cursor: z.string().min(1).max(200).optional(),
});
