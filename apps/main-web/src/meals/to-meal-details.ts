// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { z } from "zod";
import type { foodMealVersionSchema } from "@offgrid/contracts";
import type { FoodIngredient } from "../food/types.js";
import type { MealDetails, MealDetailStep } from "./types.js";

type FoodMealVersion = z.infer<typeof foodMealVersionSchema>;
type FoodMealStep = FoodMealVersion["steps"][number];

const MINUTES_PER_HOUR = 60;

export const toMealDetailStep = (step: FoodMealStep): MealDetailStep => {
  if (step.prepLeadTimeMinutes === null || step.prepLabel === null) {
    return { instruction: step.instruction };
  }
  return {
    instruction: step.instruction,
    prep: { leadTimeHours: step.prepLeadTimeMinutes / MINUTES_PER_HOUR, prepLabel: step.prepLabel },
  };
};

export const toMealDetails = (
  version: FoodMealVersion,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): MealDetails => ({
  title: version.title,
  ...(version.description === null ? {} : { description: version.description }),
  ingredients: version.ingredients.map((line) => {
    const ingredient = ingredientsById.get(line.ingredientId);
    return {
      ingredientId: line.ingredientId,
      name: ingredient?.name ?? line.ingredientId,
      displayQuantity: line.quantity,
      displayUnitLabel: ingredient?.unit ?? "",
    };
  }),
  steps: version.steps.map(toMealDetailStep),
});
