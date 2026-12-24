// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { timeZoneSchema } from "./calendar-time-zone-schema.js";
import { defineEvent } from "./define-event.js";
import { userIdSchema } from "./user-id-schema.js";

export const userTimeZoneUpdatedV1 = defineEvent({
  name: "user-time-zone-updated-v1",
  version: 1,
  schema: z.strictObject({
    userId: userIdSchema,
    timeZone: timeZoneSchema,
  }),
});
