// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { checkFoodPlanRange } from "./check-food-plan-range.js";
import { foodMealIdSchema } from "./food-meal-schemas.js";
import { foodPlanDateSchema } from "./food-plan-date-schema.js";
import { foodPlanStartTimeSchema, foodPlanTypeSchema } from "./food-plan-types-schema.js";
import { referenceCodeSchema } from "./food-reference-code-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const amountSchema = z.number().finite().min(0);

const countSchema = z.number().int().min(0);

const nutrientTotalSchema = z.strictObject({
  code: referenceCodeSchema,
  amount: amountSchema,
  partial: z.boolean(),
});

const nutritionMealSchema = z.strictObject({
  itemId: uuidSchema,
  mealId: foodMealIdSchema,
  foodType: foodPlanTypeSchema,
  startTime: foodPlanStartTimeSchema,
  title: z.string().min(1).max(100),
  servings: z.number().positive(),
  energy: z.strictObject({ amount: amountSchema, partial: z.boolean() }).nullable(),
});

export const foodMemberNutritionQuerySchema = z
  .strictObject({
    member: uuidSchema,
    from: foodPlanDateSchema,
    to: foodPlanDateSchema,
  })
  .superRefine(checkFoodPlanRange);

export const foodMemberNutritionSchema = z.strictObject({
  member: uuidSchema,
  days: z.array(
    z.strictObject({
      date: foodPlanDateSchema,
      nutrients: z.array(nutrientTotalSchema),
      meals: z.array(nutritionMealSchema),
    }),
  ),
  totals: z.array(nutrientTotalSchema),
  daysWithMeals: countSchema,
  mealCount: countSchema,
  partialMeals: z.array(z.strictObject({ date: foodPlanDateSchema, title: z.string().min(1) })),
  allergenCodes: z.array(referenceCodeSchema),
  dietTypes: z.array(z.strictObject({ code: referenceCodeSchema, mealCount: countSchema })),
});
