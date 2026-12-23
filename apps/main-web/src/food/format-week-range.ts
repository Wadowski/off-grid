// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatPlanDate } from "./format-plan-date.js";

export const formatWeekRange = (from: string, to: string): string => {
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  const end = formatPlanDate(to, {
    ...(sameMonth ? {} : { month: "short" as const }),
    day: "numeric",
  });
  return `${formatPlanDate(from, { month: "short", day: "numeric" })} – ${end}`;
};
