// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { MAX_STEPS_PER_VERSION } from "./constants.js";
import { foodMealVersionNutritionSchema } from "./food-meal-nutrition-schemas.js";
import { foodIngredientIdSchema } from "./food-ingredient-schemas.js";
import { foodMealTypeCodesSchema } from "./food-meal-type-schemas.js";
import { referenceCodeSchema } from "./food-reference-code-schema.js";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const MAX_INGREDIENTS_PER_VERSION = 200;

const MAX_IMAGES_PER_VERSION = 20;

const mealTitleSchema = z.string().trim().min(1).max(100);

const mealDescriptionSchema = z.string().trim().min(1).max(5000);

const minutesSchema = z.number().int().min(0).max(10_080);

const versionNumberSchema = z.number().int().min(1);

export const foodMealDifficultySchema = z.enum(["easy", "medium", "hard"]);

const ingredientQuantitySchema = z.number().finite().positive().max(99_999_999);

const mealIngredientInputSchema = z.strictObject({
  ingredientId: foodIngredientIdSchema,
  quantity: ingredientQuantitySchema,
  note: z.string().trim().min(1).max(200).optional(),
  optional: z.boolean().default(false),
});

const stepInstructionSchema = z.string().trim().min(1).max(2000);

const stepLeadTimeMinutesSchema = z.number().int().min(1).max(20_160);

const stepPrepLabelSchema = z.string().trim().min(1).max(100);

const imageCaptionSchema = z.string().trim().min(1).max(200);

const mealStepInputSchema = z
  .strictObject({
    instruction: stepInstructionSchema,
    durationMinutes: minutesSchema.optional(),
    prepLeadTimeMinutes: stepLeadTimeMinutesSchema.optional(),
    prepLabel: stepPrepLabelSchema.optional(),
  })
  .superRefine((step, context) => {
    if (step.prepLeadTimeMinutes !== undefined && step.prepLabel === undefined) {
      context.addIssue({
        code: "custom",
        path: ["prepLabel"],
        message: "A step with a lead time needs a label.",
      });
    }
    if (step.prepLabel !== undefined && step.prepLeadTimeMinutes === undefined) {
      context.addIssue({
        code: "custom",
        path: ["prepLeadTimeMinutes"],
        message: "A step with a label needs a lead time.",
      });
    }
  });

const mealImageInputSchema = z.strictObject({
  fileId: uuidSchema,
  caption: imageCaptionSchema.optional(),
});

const mealTranslationSchema = z.strictObject({
  title: mealTitleSchema,
  description: mealDescriptionSchema.optional(),
});

const mealTranslationsSchema = z.strictObject({
  en: mealTranslationSchema.optional(),
  pl: mealTranslationSchema.optional(),
});

const mealVersionContentFields = {
  title: mealTitleSchema,
  description: mealDescriptionSchema.optional(),
  servings: z.number().int().min(1).max(1000),
  prepMinutes: minutesSchema.optional(),
  cookMinutes: minutesSchema.optional(),
  difficulty: foodMealDifficultySchema.optional(),
  coverFileId: uuidSchema.optional(),
  ingredients: z.array(mealIngredientInputSchema).min(1).max(MAX_INGREDIENTS_PER_VERSION),
  steps: z.array(mealStepInputSchema).max(MAX_STEPS_PER_VERSION).default([]),
  images: z.array(mealImageInputSchema).max(MAX_IMAGES_PER_VERSION).default([]),
  translations: mealTranslationsSchema.optional(),
};

export const foodMealIdSchema = uuidSchema;

export const foodMealParamsSchema = z.strictObject({ id: foodMealIdSchema });

export const foodMealVersionParamsSchema = z.strictObject({
  id: foodMealIdSchema,
  v: z.coerce.number().int().min(1),
});

export const createFoodMealRequestSchema = z.strictObject(mealVersionContentFields);

export const publishFoodMealVersionRequestSchema = z.strictObject({
  ...mealVersionContentFields,
  basedOnVersion: versionNumberSchema,
});

const mealIngredientSchema = z.strictObject({
  ingredientId: foodIngredientIdSchema,
  quantity: ingredientQuantitySchema,
  note: z.string().min(1).max(200).nullable(),
  optional: z.boolean(),
});

const mealStepSchema = z.strictObject({
  instruction: stepInstructionSchema,
  durationMinutes: minutesSchema.nullable(),
  prepLeadTimeMinutes: stepLeadTimeMinutesSchema.nullable(),
  prepLabel: stepPrepLabelSchema.nullable(),
});

const mealImageSchema = z.strictObject({
  fileId: uuidSchema,
  caption: imageCaptionSchema.nullable(),
});

export const foodMealVersionSchema = z.strictObject({
  mealId: foodMealIdSchema,
  versionNumber: versionNumberSchema,
  title: mealTitleSchema,
  description: mealDescriptionSchema.nullable(),
  servings: z.number().int().min(1).max(1000),
  prepMinutes: minutesSchema.nullable(),
  cookMinutes: minutesSchema.nullable(),
  difficulty: foodMealDifficultySchema.nullable(),
  coverFileId: uuidSchema.nullable(),
  ingredients: z.array(mealIngredientSchema),
  steps: z.array(mealStepSchema),
  images: z.array(mealImageSchema),
  translations: mealTranslationsSchema,
  createdAt: timestampSchema,
});

export const foodMealForkOriginSchema = z.strictObject({
  mealId: foodMealIdSchema,
  versionNumber: versionNumberSchema,
});

export const foodMealSchema = z.strictObject({
  id: foodMealIdSchema,
  createdBy: uuidSchema,
  forkedFrom: foodMealForkOriginSchema.nullable(),
  archivedAt: timestampSchema.nullable(),
  currentVersionNumber: versionNumberSchema,
  currentVersion: foodMealVersionSchema,
  typeCodes: foodMealTypeCodesSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  version: z.number().int().min(1),
});

const foodMealSearchResultSchema = foodMealSchema.extend({
  nutrition: foodMealVersionNutritionSchema,
});

export const foodMealListSchema = z.strictObject({
  meals: z.array(foodMealSearchResultSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});

const MAX_TYPE_FILTERS = 10;

const MAX_DIET_FILTERS = 10;

const MAX_ALLERGEN_FILTERS = 20;

const splitCodeFilterValues = (value: unknown): unknown => {
  if (value === undefined) {
    return undefined;
  }
  return [value]
    .flat()
    .flatMap((part) => (typeof part === "string" ? part.split(",") : [part]))
    .map((part) => (typeof part === "string" ? part.trim() : part))
    .filter((part) => part !== "");
};

const codeFilterSchema = (maxCodes: number) =>
  z.preprocess(splitCodeFilterValues, z.array(referenceCodeSchema).max(maxCodes).optional());

export const foodMealSearchQuerySchema = z.strictObject({
  q: z.string().trim().min(1).max(100).optional(),
  type: codeFilterSchema(MAX_TYPE_FILTERS),
  diet: codeFilterSchema(MAX_DIET_FILTERS),
  excludeAllergen: codeFilterSchema(MAX_ALLERGEN_FILTERS),
  maxPrepMinutes: z.coerce.number().pipe(minutesSchema).optional(),
  includeArchived: noteBooleanQuerySchema.default(false),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().min(1).max(512).optional(),
});
