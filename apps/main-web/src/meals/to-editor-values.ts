// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealEditorStep, MealEditorValues } from "./to-create-meal-request.js";
import type { FoodIngredient } from "../food/types.js";
import type { MealIngredientLineValues } from "./to-meal-ingredient-input.js";

const MINUTES_PER_HOUR = 60;

type StoredUnitCode = "g" | "ml" | "piece";

type VersionIngredientLine = {
  readonly ingredientId: string;
  readonly quantity: number;
  readonly optional: boolean;
};

type VersionStep = {
  readonly instruction: string;
  readonly prepLeadTimeMinutes: number | null;
  readonly prepLabel: string | null;
};

type VersionForEditor = {
  readonly title: string;
  readonly description: string | null;
  readonly servings: number;
  readonly ingredients: readonly VersionIngredientLine[];
  readonly steps: readonly VersionStep[];
  readonly coverFileId: string | null;
};

const toStoredUnitCode = (unit: string): StoredUnitCode => {
  if (unit === "piece" || unit === "ml") {
    return unit;
  }
  return "g";
};

const toEditorLine = (
  line: VersionIngredientLine,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): MealIngredientLineValues => ({
  ingredientId: line.ingredientId,
  displayQuantity: line.quantity,
  displayUnitCode: toStoredUnitCode(ingredientsById.get(line.ingredientId)?.unit ?? "g"),
  optional: line.optional,
});

const toEditorStep = (step: VersionStep): MealEditorStep =>
  step.prepLeadTimeMinutes === null || step.prepLabel === null
    ? { instruction: step.instruction }
    : {
        instruction: step.instruction,
        prep: {
          leadTimeHours: step.prepLeadTimeMinutes / MINUTES_PER_HOUR,
          prepLabel: step.prepLabel,
        },
      };

export const toEditorValues = (
  version: VersionForEditor,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): MealEditorValues => ({
  title: version.title,
  description: version.description ?? "",
  servings: version.servings,
  ingredients: version.ingredients.map((line) => toEditorLine(line, ingredientsById)),
  steps: version.steps.map(toEditorStep),
  ...(version.coverFileId === null ? {} : { coverFileId: version.coverFileId }),
});
