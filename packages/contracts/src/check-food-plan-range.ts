// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { z } from "zod";
import { MAX_PLAN_RANGE_DAYS } from "./constants.js";
import { foodPlanDayCount } from "./food-plan-day-count.js";

export const checkFoodPlanRange = (
  range: { readonly from: string; readonly to: string },
  context: z.RefinementCtx,
): void => {
  if (range.from > range.to) {
    context.addIssue({ code: "custom", path: ["to"], message: "to is before from." });
  } else if (foodPlanDayCount(range.from, range.to) > MAX_PLAN_RANGE_DAYS) {
    context.addIssue({
      code: "custom",
      path: ["to"],
      message: `The range is longer than ${MAX_PLAN_RANGE_DAYS} days.`,
    });
  }
};
