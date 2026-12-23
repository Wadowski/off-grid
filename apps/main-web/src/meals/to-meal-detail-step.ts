// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MINUTES_PER_HOUR } from "./constants.js";
import type { MealDetailStep, VersionStep } from "./types.js";

export const toMealDetailStep = (step: VersionStep): MealDetailStep =>
  step.prepLeadTimeMinutes === null || step.prepLabel === null
    ? { instruction: step.instruction }
    : {
        instruction: step.instruction,
        prep: {
          leadTimeHours: step.prepLeadTimeMinutes / MINUTES_PER_HOUR,
          prepLabel: step.prepLabel,
        },
      };
