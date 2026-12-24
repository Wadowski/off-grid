// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealPlanItemEventPayloadV2Schema } from "./meal-plan-item-event-payload-v2-schema.js";

export const mealPlanItemUpdatedV2 = defineEvent({
  name: "meal-plan-item-updated-v2",
  version: 2,
  schema: mealPlanItemEventPayloadV2Schema,
});
