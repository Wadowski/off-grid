// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemAssigneeIdsSchema } from "./meal-plan-item-assignee-ids-schema.js";
import { mealPlanItemEventPayloadSchema } from "./meal-plan-item-event-payload-schema.js";

export const mealPlanItemRemovedPayloadV2Schema = mealPlanItemEventPayloadSchema.extend({
  assigneeUserIds: mealPlanItemAssigneeIdsSchema,
});
