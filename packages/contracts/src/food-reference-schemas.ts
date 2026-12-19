// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const referenceCodeSchema = z.string().regex(/^[a-z][a-z0-9_]{0,63}$/);

const referenceNameSchema = z.string().min(1).max(100);

const foodNutrientSchema = z.object({
  code: referenceCodeSchema,
  group: z.enum(["macro", "micro"]),
  unit: z.enum(["kcal", "g", "mg", "ug"]),
  name: referenceNameSchema,
});

export const foodNutrientListSchema = z.object({
  nutrients: z.array(foodNutrientSchema),
});

const foodAllergenSchema = z.object({
  code: referenceCodeSchema,
  name: referenceNameSchema,
});

export const foodAllergenListSchema = z.object({
  allergens: z.array(foodAllergenSchema),
});

const foodDietTypeSchema = z.object({
  code: referenceCodeSchema,
  name: referenceNameSchema,
});

export const foodDietTypeListSchema = z.object({
  dietTypes: z.array(foodDietTypeSchema),
});

export const foodIngredientCategorySchema = z.object({
  code: referenceCodeSchema,
  name: z.string().min(1).max(60),
});

export const foodIngredientCategoryListSchema = z.object({
  categories: z.array(foodIngredientCategorySchema),
});

export const createFoodIngredientCategoryRequestSchema = z.object({
  name: z.string().trim().min(1).max(60),
});
