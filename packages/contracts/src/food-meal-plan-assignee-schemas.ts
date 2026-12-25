// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { MAX_MEAL_PLAN_ASSIGNEES } from "./constants.js";
import { displayNameSchema } from "./display-name-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const assigneeServingsSchema = z.number().positive().max(1000).multipleOf(0.01);

export const foodMealPlanAssigneeInputsSchema = z
  .array(z.strictObject({ userId: uuidSchema, servings: assigneeServingsSchema.optional() }))
  .max(MAX_MEAL_PLAN_ASSIGNEES)
  .refine((assignees) => new Set(assignees.map((one) => one.userId)).size === assignees.length, {
    message: "Name each assignee once.",
  });

export const foodMealPlanAssigneeSchema = z.strictObject({
  userId: uuidSchema,
  displayName: displayNameSchema.nullable(),
  servings: assigneeServingsSchema.nullable(),
});

export const setFoodMealPlanItemAssigneesRequestSchema = z.strictObject({
  version: z.number().int().min(1),
  assignees: foodMealPlanAssigneeInputsSchema,
});
