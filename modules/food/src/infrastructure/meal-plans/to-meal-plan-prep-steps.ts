// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanItemPrepStep } from "@offgrid/contracts";
import type { MealPlanStepRow } from "../../types.js";

export const toMealPlanPrepSteps = (rows: readonly MealPlanStepRow[]): MealPlanItemPrepStep[] =>
  rows.flatMap((row) =>
    row.prepLabel === null || row.prepLeadTimeMinutes === null
      ? []
      : [
          {
            position: row.sortOrder,
            label: row.prepLabel,
            leadTimeMinutes: row.prepLeadTimeMinutes,
            durationMinutes: row.durationMinutes,
          },
        ],
  );
