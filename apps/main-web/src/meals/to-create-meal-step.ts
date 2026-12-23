// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MINUTES_PER_HOUR } from "./constants.js";
import type { MealEditorStep } from "./types.js";

export const toCreateMealStep = (step: MealEditorStep) =>
  step.prep === undefined
    ? { instruction: step.instruction }
    : {
        instruction: step.instruction,
        prepLeadTimeMinutes: Math.round(step.prep.leadTimeHours * MINUTES_PER_HOUR),
        prepLabel: step.prep.prepLabel,
      };
