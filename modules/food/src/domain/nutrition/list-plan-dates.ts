// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatPlanDate } from "../meal-plans/format-plan-date.js";
import { parsePlanDate } from "../meal-plans/parse-plan-date.js";

export const listPlanDates = (from: string, to: string): string[] => {
  const dates: string[] = [];
  const day = parsePlanDate(from);
  while (formatPlanDate(day) <= to) {
    dates.push(formatPlanDate(day));
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return dates;
};
