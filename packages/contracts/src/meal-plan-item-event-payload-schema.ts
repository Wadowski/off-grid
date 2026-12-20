// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealIdSchema } from "./food-meal-schemas.js";
import { foodMealPlanItemSchema } from "./food-meal-plan-schemas.js";

export const mealPlanItemEventPayloadSchema = foodMealPlanItemSchema
  .omit({
    latestVersionNumber: true,
    newerVersionAvailable: true,
    createdAt: true,
    updatedAt: true,
    mealId: true,
    id: true,
  })
  .extend({
    itemId: foodMealPlanItemSchema.shape.id,
    planId: foodMealIdSchema,
    mealId: foodMealIdSchema,
  })
  .strict();
