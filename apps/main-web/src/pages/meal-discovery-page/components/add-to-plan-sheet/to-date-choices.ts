// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { addPlanDays } from "../../../../food/meal-plan-week.js";
import type { ChoiceChip } from "@offgrid/ui";

export const toDateChoices = (from: string, count: number): readonly ChoiceChip[] =>
  Array.from({ length: count }, (_, offset) => {
    const date = addPlanDays(from, offset);
    return {
      code: date,
      label: formatPlanDate(date, { weekday: "short", day: "numeric" }),
    };
  });
