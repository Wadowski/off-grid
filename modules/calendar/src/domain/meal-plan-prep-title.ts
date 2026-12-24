// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EVENT_TITLE_MAX_LENGTH } from "@offgrid/contracts";
import { OVERDUE_PREP_TITLE_PREFIX } from "../constants.js";

export const mealPlanPrepTitle = (input: {
  readonly prepLabel: string;
  readonly foodType: string;
  readonly mealTitle: string;
  readonly isOverdue: boolean;
}): string => {
  const prefix = input.isOverdue ? OVERDUE_PREP_TITLE_PREFIX : "";
  return `${prefix}${input.prepLabel} for ${input.foodType}: ${input.mealTitle}`
    .slice(0, EVENT_TITLE_MAX_LENGTH)
    .replace(/[\uD800-\uDBFF]$/, "");
};
