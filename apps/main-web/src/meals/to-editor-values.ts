// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../food/types.js";
import { toEditorLine } from "./to-editor-line.js";
import { toMealDetailStep } from "./to-meal-detail-step.js";
import type { LoadedMealValues, VersionForEditor } from "./types.js";

export const toEditorValues = (
  version: VersionForEditor,
  ingredientsById: ReadonlyMap<string, FoodIngredient>,
): LoadedMealValues => ({
  title: version.title,
  description: version.description ?? "",
  servings: version.servings,
  ingredients: version.ingredients.map((line) => toEditorLine(ingredientsById, line)),
  steps: version.steps.map(toMealDetailStep),
  ...(version.coverFileId === null ? {} : { coverFileId: version.coverFileId }),
});
