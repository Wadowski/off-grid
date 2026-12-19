// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealArchivedPayloadSchema } from "./meal-event-payload-schema.js";

export const mealArchivedV1 = defineEvent({
  name: "meal-archived-v1",
  version: 1,
  schema: mealArchivedPayloadSchema,
});
