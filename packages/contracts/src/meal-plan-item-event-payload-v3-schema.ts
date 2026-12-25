// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemAssigneeIdsSchema } from "./meal-plan-item-assignee-ids-schema.js";
import { mealPlanItemEventPayloadV2Schema } from "./meal-plan-item-event-payload-v2-schema.js";

export const mealPlanItemEventPayloadV3Schema = mealPlanItemEventPayloadV2Schema.extend({
  assigneeUserIds: mealPlanItemAssigneeIdsSchema,
});
