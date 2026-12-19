// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { eventTitleSchema } from "./calendar-event-fields-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const calendarEventLinkableKind = {
  type: "calendar-event",
  endSchema: z.object({
    type: z.literal("calendar-event"),
    id: uuidSchema,
    title: eventTitleSchema,
  }),
  linksWith: ["calendar-event", "file", "list", "note"],
} as const;
