// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanRecord, MealPlanRow } from "../../types.js";
import { formatPlanDate } from "../../domain/meal-plans/format-plan-date.js";
import { toMealPlanItemRecord } from "./to-meal-plan-item-record.js";

export const toMealPlanRecord = (row: MealPlanRow): MealPlanRecord => ({
  id: row.id,
  planDate: formatPlanDate(row.planDate),
  notes: row.notes,
  version: row.version,
  items: row.items.map(toMealPlanItemRecord),
});
