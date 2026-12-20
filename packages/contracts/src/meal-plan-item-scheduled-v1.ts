// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealPlanItemEventPayloadSchema } from "./meal-plan-item-event-payload-schema.js";

export const mealPlanItemScheduledV1 = defineEvent({
  name: "meal-plan-item-scheduled-v1",
  version: 1,
  schema: mealPlanItemEventPayloadSchema,
});
