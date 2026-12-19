// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { foodUnitCodeSchema } from "./food-unit-list-schema.js";
import { referenceCodeSchema } from "./food-reference-code-schema.js";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const MAX_CODES_PER_SET = 64;

const ingredientNameSchema = z.string().trim().min(1).max(100);

const nutrientAmountSchema = z.number().finite().min(0).max(99_999_999);

const ingredientNutrientSchema = z.strictObject({
  code: referenceCodeSchema,
  amount: nutrientAmountSchema,
});

const hasUniqueValues = (values: readonly string[]) => new Set(values).size === values.length;

const uniqueCodesSchema = z
  .array(referenceCodeSchema)
  .max(MAX_CODES_PER_SET)
  .refine(hasUniqueValues, "Codes must be unique.");

const nutrientsSchema = z
  .array(ingredientNutrientSchema)
  .max(MAX_CODES_PER_SET)
  .refine((nutrients) => hasUniqueValues(nutrients.map((nutrient) => nutrient.code)), {
    message: "Nutrient codes must be unique.",
  });

const translationsInputSchema = z.strictObject({
  en: ingredientNameSchema.optional(),
  pl: ingredientNameSchema.optional(),
});

export const foodIngredientIdSchema = uuidSchema;

export const foodIngredientParamsSchema = z.strictObject({ id: foodIngredientIdSchema });

export const createFoodIngredientRequestSchema = z.strictObject({
  name: ingredientNameSchema,
  categoryCode: referenceCodeSchema,
  unit: foodUnitCodeSchema,
  nutrients: nutrientsSchema.optional(),
  allergenCodes: uniqueCodesSchema.optional(),
  dietTypeCodes: uniqueCodesSchema.optional(),
  translations: translationsInputSchema.optional(),
});

export const updateFoodIngredientRequestSchema = z.strictObject({
  version: z.number().int().min(1),
  name: ingredientNameSchema.optional(),
  categoryCode: referenceCodeSchema.optional(),
  nutrients: nutrientsSchema.optional(),
  allergenCodes: uniqueCodesSchema.optional(),
  dietTypeCodes: uniqueCodesSchema.optional(),
  translations: translationsInputSchema.optional(),
});

export const foodIngredientSchema = z.strictObject({
  id: foodIngredientIdSchema,
  name: ingredientNameSchema,
  categoryCode: referenceCodeSchema,
  unit: foodUnitCodeSchema,
  nutrients: z.array(ingredientNutrientSchema),
  allergenCodes: z.array(referenceCodeSchema),
  dietTypeCodes: z.array(referenceCodeSchema),
  translations: translationsInputSchema,
  createdBy: uuidSchema,
  archivedAt: timestampSchema.nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  version: z.number().int().min(1),
});

export const foodIngredientListSchema = z.strictObject({
  ingredients: z.array(foodIngredientSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});

export const foodIngredientSearchQuerySchema = z.strictObject({
  q: z.string().trim().min(1).max(100).optional(),
  category: referenceCodeSchema.optional(),
  allergen: referenceCodeSchema.optional(),
  dietType: referenceCodeSchema.optional(),
  includeArchived: noteBooleanQuerySchema.default(false),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().min(1).max(512).optional(),
});

export type CreateFoodIngredientRequest = z.input<typeof createFoodIngredientRequestSchema>;
export type UpdateFoodIngredientRequest = z.input<typeof updateFoodIngredientRequestSchema>;
export type FoodIngredientSearchQuery = z.input<typeof foodIngredientSearchQuerySchema>;
