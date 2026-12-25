// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanItemStateSchema } from "./food-meal-plan-schemas.js";
import { uuidSchema } from "./uuid-schema.js";

export const mealPlanItemEventPayloadSchema = foodMealPlanItemStateSchema
  .omit({
    latestVersionNumber: true,
    newerVersionAvailable: true,
    createdAt: true,
    updatedAt: true,
    id: true,
  })
  .extend({
    itemId: foodMealPlanItemStateSchema.shape.id,
    planId: uuidSchema,
  })
  .strict();
