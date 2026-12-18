// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { insertMealPlanCalendar } from "../../infrastructure/calendars/insert-meal-plan-calendar.js";

export const createMealPlanCalendar = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<void> => {
  await withUserContext(tx, userId);
  await insertMealPlanCalendar(tx, { calendarId: randomUUID(), userId });
};
