// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFoodMealRequest } from "@offgrid/contracts";
import { toCreateMealStep } from "./to-create-meal-step.js";
import { toMealIngredientInput } from "./to-meal-ingredient-input.js";
import type { MealEditorValues } from "./types.js";

export const toCreateMealRequest = (values: MealEditorValues): CreateFoodMealRequest => {
  const description = values.description.trim();
  return {
    title: values.title.trim(),
    ...(description === "" ? {} : { description }),
    servings: values.servings,
    ...(values.coverFileId === undefined ? {} : { coverFileId: values.coverFileId }),
    ingredients: values.ingredients.map(toMealIngredientInput),
    steps: values.steps.map(toCreateMealStep),
    images: [],
  };
};
