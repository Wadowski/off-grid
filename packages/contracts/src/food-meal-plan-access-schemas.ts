// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { displayNameSchema } from "./display-name-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const foodMealPlanAccessTypeSchema = z.enum(["view", "edit"]);

export const foodMealPlanAccessParamsSchema = z.strictObject({ userId: uuidSchema });

export const setFoodMealPlanAccessRequestSchema = z.strictObject({
  access: foodMealPlanAccessTypeSchema,
});

export const foodMealPlanMemberAccessSchema = z.strictObject({
  userId: uuidSchema,
  displayName: displayNameSchema.nullable(),
  access: foodMealPlanAccessTypeSchema,
});

export const foodMealPlanAccessListSchema = z.strictObject({
  members: z.array(foodMealPlanMemberAccessSchema),
});
