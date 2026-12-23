// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toEditorLine } from "./to-editor-line.js";
import { toEditorStep } from "./to-editor-step.js";
import type { MealEditorValues, VersionForEditor } from "./types.js";

export const toEditorValues = (
  version: VersionForEditor,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): MealEditorValues => ({
  title: version.title,
  description: version.description ?? "",
  servings: version.servings,
  ingredients: version.ingredients.map((line) => toEditorLine(ingredientsById, line)),
  steps: version.steps.map(toEditorStep),
});
