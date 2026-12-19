// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealCreatedPayloadSchema } from "./meal-event-payload-schema.js";

export const mealCreatedV1 = defineEvent({
  name: "meal-created-v1",
  version: 1,
  schema: mealCreatedPayloadSchema,
});
