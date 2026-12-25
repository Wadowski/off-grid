// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealPlanItemEventPayloadV3Schema } from "./meal-plan-item-event-payload-v3-schema.js";

export const mealPlanItemUpdatedV3 = defineEvent({
  name: "meal-plan-item-updated-v3",
  version: 3,
  schema: mealPlanItemEventPayloadV3Schema,
});
