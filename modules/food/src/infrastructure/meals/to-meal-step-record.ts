// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealStep, MealVersionRow } from "../../types.js";

export const toMealStepRecord = (row: MealVersionRow["steps"][number]): MealStep => ({
  instruction: row.instruction,
  durationMinutes: row.durationMinutes,
  prepLeadTimeMinutes: row.prepLeadTimeMinutes,
  prepLabel: row.prepLabel,
});
