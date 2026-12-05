// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { calendarViewEventSchema } from "./calendar-view-event-schema.js";

export const calendarEventSearchResultSchema = z.object({
  events: z.array(calendarViewEventSchema),
  nextCursor: z.string().nullable(),
});
