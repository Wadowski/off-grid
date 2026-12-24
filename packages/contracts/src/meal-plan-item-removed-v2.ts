// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { mealPlanItemRemovedPayloadV2Schema } from "./meal-plan-item-removed-payload-v2-schema.js";

export const mealPlanItemRemovedV2 = defineEvent({
  name: "meal-plan-item-removed-v2",
  version: 2,
  schema: mealPlanItemRemovedPayloadV2Schema,
});
