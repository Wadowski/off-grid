// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { foodIngredientIdSchema } from "./food-ingredient-schemas.js";
import {
  foodMealDifficultySchema,
  foodMealForkOriginSchema,
  foodMealIdSchema,
} from "./food-meal-schemas.js";
import { foodMealTypeCodesSchema } from "./food-meal-type-schemas.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const mealVersionSnapshotFields = {
  mealId: foodMealIdSchema,
  versionNumber: z.number().int().min(1),
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(5000).nullable(),
  servings: z.number().int().min(1).max(1000),
  prepMinutes: z.number().int().min(0).max(10_080).nullable(),
  cookMinutes: z.number().int().min(0).max(10_080).nullable(),
  difficulty: foodMealDifficultySchema.nullable(),
  coverFileId: uuidSchema.nullable(),
  ingredients: z.array(
    z.strictObject({
      ingredientId: foodIngredientIdSchema,
      quantity: z.number().finite().positive(),
      optional: z.boolean(),
    }),
  ),
  version: z.number().int().min(1),
};

export const mealCreatedPayloadSchema = z.strictObject({
  ...mealVersionSnapshotFields,
  forkedFrom: foodMealForkOriginSchema.nullable(),
});

export const mealVersionPublishedPayloadSchema = z.strictObject(mealVersionSnapshotFields);

export const mealArchivedPayloadSchema = z.strictObject({
  mealId: foodMealIdSchema,
  archivedAt: timestampSchema,
  version: z.number().int().min(1),
});

export const mealTypesChangedPayloadSchema = z.strictObject({
  mealId: foodMealIdSchema,
  typeCodes: foodMealTypeCodesSchema,
  version: z.number().int().min(1),
});
