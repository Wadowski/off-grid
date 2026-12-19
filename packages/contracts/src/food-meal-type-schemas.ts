// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { referenceCodeSchema } from "./food-reference-code-schema.js";

const MAX_TYPES_PER_MEAL = 20;

export const foodMealTypeCodesSchema = z.array(referenceCodeSchema).max(MAX_TYPES_PER_MEAL);

export const foodMealTypeSchema = z.strictObject({
  code: referenceCodeSchema,
  name: z.string().min(1).max(60),
});

export const foodMealTypeListSchema = z.array(foodMealTypeSchema);

export const createFoodMealTypeRequestSchema = z.strictObject({
  name: z.string().trim().min(1).max(60),
});

export const setFoodMealTypesRequestSchema = z.strictObject({
  typeCodes: foodMealTypeCodesSchema,
});
