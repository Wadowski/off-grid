// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { calendarEventSchema } from "./calendar-event-schema.js";
import { crossEntityLinkSchema } from "./cross-entity-link-schema.js";

export const listCalendarEventSchema = z.object({
  event: calendarEventSchema,
  link: crossEntityLinkSchema,
});
