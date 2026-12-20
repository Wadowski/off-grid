// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealTypesChangedPayloadSchema } from "./meal-event-payload-schema.js";

export const mealTypesChangedV1 = defineEvent({
  name: "meal-types-changed-v1",
  version: 1,
  schema: mealTypesChangedPayloadSchema,
});
