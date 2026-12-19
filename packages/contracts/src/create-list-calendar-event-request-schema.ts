// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { buildCreateCalendarEventRequestSchema } from "./create-calendar-event-request-schema.js";
import { calendarIdSchema } from "./calendar-id-schema.js";
import { eventTitleSchema } from "./calendar-event-fields-schema.js";

export const createListCalendarEventRequestSchema = buildCreateCalendarEventRequestSchema(
  eventTitleSchema.optional(),
  { calendarId: calendarIdSchema },
);
