// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { addPlanDays } from "../../../../food/meal-plan-week.js";
import type { ChoiceChip } from "../choice-chips/types.js";

export const toDateChoices = (from: string, count: number): readonly ChoiceChip[] =>
  Array.from({ length: count }, (_, offset) => {
    const date = addPlanDays(from, offset);
    return {
      code: date,
      label: new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    };
  });
