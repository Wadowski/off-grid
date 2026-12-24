// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import {
  foodMealPlanAssigneeInputsSchema,
  foodMealPlanAssigneeSchema,
} from "./food-meal-plan-assignee-schemas.js";
import {
  foodMealPlanScopeFilterSchema,
  foodMealPlanScopeSchema,
} from "./food-meal-plan-scope-schemas.js";
import { foodMealIdSchema } from "./food-meal-schemas.js";
import { foodPlanDateSchema } from "./food-plan-date-schema.js";
import { foodPlanDayCount } from "./food-plan-day-count.js";
import {
  foodPlanItemStatusSchema,
  foodPlanStartTimeSchema,
  foodPlanTypeSchema,
} from "./food-plan-types-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const MAX_PLAN_RANGE_DAYS = 62;

const durationSchema = z.number().int().min(1).max(1440);

export const servingsSchema = z.number().int().min(1).max(1000);

const itemNotesSchema = z.string().trim().min(1).max(500);

const planNotesSchema = z.string().trim().min(1).max(2000);

const versionNumberSchema = z.number().int().min(1);

const itemVersionSchema = z.number().int().min(1);

export const foodMealPlanDateParamsSchema = z.strictObject({ date: foodPlanDateSchema });

export const foodMealPlanItemParamsSchema = z.strictObject({
  date: foodPlanDateSchema,
  itemId: uuidSchema,
});

export const foodMealPlanRangeQuerySchema = z
  .strictObject({
    from: foodPlanDateSchema,
    to: foodPlanDateSchema,
    scope: foodMealPlanScopeFilterSchema.optional(),
  })
  .superRefine((range, context) => {
    if (range.from > range.to) {
      context.addIssue({ code: "custom", path: ["to"], message: "to is before from." });
    } else if (foodPlanDayCount(range.from, range.to) > MAX_PLAN_RANGE_DAYS) {
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: `The range is longer than ${MAX_PLAN_RANGE_DAYS} days.`,
      });
    }
  });

export const addFoodMealPlanItemRequestSchema = z
  .strictObject({
    scope: foodMealPlanScopeSchema.optional(),
    mealId: foodMealIdSchema,
    versionNumber: versionNumberSchema.optional(),
    foodType: foodPlanTypeSchema,
    startTime: foodPlanStartTimeSchema.optional(),
    durationMinutes: durationSchema.optional(),
    servings: servingsSchema.optional(),
    notes: itemNotesSchema.optional(),
    assignees: foodMealPlanAssigneeInputsSchema.optional(),
  })
  .refine((body) => body.scope === "family" || body.assignees === undefined, {
    path: ["assignees"],
    message: "A personal item has only its owner.",
  });

export const updateFoodMealPlanItemRequestSchema = z
  .strictObject({
    version: itemVersionSchema,
    startTime: foodPlanStartTimeSchema.optional(),
    durationMinutes: durationSchema.optional(),
    servings: servingsSchema.optional(),
    notes: itemNotesSchema.nullable().optional(),
    status: foodPlanItemStatusSchema.optional(),
    versionNumber: versionNumberSchema.optional(),
  })
  .refine((body) => Object.keys(body).some((key) => key !== "version"), {
    message: "Send at least one field to change.",
  });

export const moveFoodMealPlanItemRequestSchema = z
  .strictObject({
    version: itemVersionSchema,
    foodType: foodPlanTypeSchema.optional(),
    startTime: foodPlanStartTimeSchema.optional(),
    date: foodPlanDateSchema.optional(),
  })
  .refine(
    (body) =>
      body.foodType !== undefined || body.startTime !== undefined || body.date !== undefined,
    {
      message: "Send a food type, a start time or a date.",
    },
  );

export const setFoodMealPlanNotesRequestSchema = z.strictObject({
  scope: foodMealPlanScopeSchema.optional(),
  version: itemVersionSchema,
  notes: planNotesSchema.nullable(),
});

export const foodMealPlanItemStateSchema = z.strictObject({
  id: uuidSchema,
  date: foodPlanDateSchema,
  foodType: foodPlanTypeSchema,
  startTime: foodPlanStartTimeSchema,
  durationMinutes: durationSchema,
  servings: servingsSchema,
  notes: z.string().min(1).max(500).nullable(),
  status: foodPlanItemStatusSchema,
  mealId: foodMealIdSchema,
  mealVersionId: uuidSchema,
  versionNumber: versionNumberSchema,
  latestVersionNumber: versionNumberSchema,
  newerVersionAvailable: z.boolean(),
  title: z.string().min(1).max(100),
  version: itemVersionSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const foodMealPlanItemSchema = foodMealPlanItemStateSchema.extend({
  everyone: z.boolean(),
  assignees: z.array(foodMealPlanAssigneeSchema),
});

export const foodMealPlanSchema = z.strictObject({
  date: foodPlanDateSchema,
  scope: foodMealPlanScopeSchema,
  canEdit: z.boolean(),
  notes: z.string().min(1).max(2000).nullable(),
  version: itemVersionSchema,
  items: z.array(foodMealPlanItemSchema),
});

export const foodMealPlanListSchema = z.strictObject({
  plans: z.array(foodMealPlanSchema),
});
