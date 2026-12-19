// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealVersionPublishedPayloadSchema } from "./meal-event-payload-schema.js";

export const mealVersionPublishedV1 = defineEvent({
  name: "meal-version-published-v1",
  version: 1,
  schema: mealVersionPublishedPayloadSchema,
});
