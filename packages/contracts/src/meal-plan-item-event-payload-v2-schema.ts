// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { MAX_STEPS_PER_VERSION } from "./constants.js";
import { foodMealVersionSchema } from "./food-meal-schemas.js";
import { mealPlanItemEventPayloadSchema } from "./meal-plan-item-event-payload-schema.js";

const mealStepShape = foodMealVersionSchema.shape.steps.element.shape;

const mealPlanItemPrepStepSchema = z.strictObject({
  position: z.number().int().min(0),
  label: mealStepShape.prepLabel.unwrap(),
  leadTimeMinutes: mealStepShape.prepLeadTimeMinutes.unwrap(),
  durationMinutes: mealStepShape.durationMinutes,
});

export const mealPlanItemEventPayloadV2Schema = mealPlanItemEventPayloadSchema.extend({
  prepSteps: z.array(mealPlanItemPrepStepSchema).max(MAX_STEPS_PER_VERSION),
});
