// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFoodMealRequest } from "@offgrid/contracts";
import { toMealIngredientInput } from "./to-meal-ingredient-input.js";
import type { MealIngredientLineValues } from "./to-meal-ingredient-input.js";

const MINUTES_PER_HOUR = 60;

export type MealEditorStep = {
  readonly instruction: string;
  readonly prep?: {
    readonly leadTimeHours: number;
    readonly prepLabel: string;
  };
};

export type MealEditorValues = {
  readonly title: string;
  readonly description: string;
  readonly servings: number;
  readonly ingredients: readonly MealIngredientLineValues[];
  readonly steps: readonly MealEditorStep[];
  readonly coverFileId?: string | undefined;
};

const toCreateMealStep = (step: MealEditorStep) =>
  step.prep === undefined
    ? { instruction: step.instruction }
    : {
        instruction: step.instruction,
        prepLeadTimeMinutes: Math.round(step.prep.leadTimeHours * MINUTES_PER_HOUR),
        prepLabel: step.prep.prepLabel,
      };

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
