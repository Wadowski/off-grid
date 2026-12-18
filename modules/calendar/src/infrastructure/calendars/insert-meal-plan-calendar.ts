// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import {
  MEAL_PLAN_CALENDAR_COLOR,
  MEAL_PLAN_CALENDAR_NAME,
  MEAL_PLAN_MODULE,
} from "../../domain/meal-plan-calendar.js";

export const insertMealPlanCalendar = async (
  tx: ModuleTransaction,
  input: { readonly calendarId: string; readonly userId: string },
): Promise<void> => {
  await tx.calendar.createMany({
    data: [
      {
        calendarId: input.calendarId,
        userId: input.userId,
        name: MEAL_PLAN_CALENDAR_NAME,
        color: MEAL_PLAN_CALENDAR_COLOR,
        isDefault: false,
        managedByModule: MEAL_PLAN_MODULE,
      },
    ],
    skipDuplicates: true,
  });
};
