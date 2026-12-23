// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toDraftLineValues } from "./to-draft-line-values.js";
import type { MealDraft, MealEditorValues } from "./types.js";

export const toDraftValues = (draft: MealDraft): MealEditorValues => ({
  title: draft.title,
  description: draft.description,
  servings: Number(draft.servings),
  coverFileId: draft.coverFileId,
  ingredients: draft.ingredients.map(toDraftLineValues),
  steps: draft.steps.filter((step) => step.instruction.trim() !== ""),
});
