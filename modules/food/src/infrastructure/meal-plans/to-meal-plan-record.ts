// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanAudience, MealPlanRecord, MealPlanRow } from "../../types.js";
import { formatPlanDate } from "../../domain/meal-plans/format-plan-date.js";
import { toMealPlanItemRecord } from "./to-meal-plan-item-record.js";

export const toMealPlanRecord = (
  row: MealPlanRow,
  audience: MealPlanAudience,
  canEditFamily: boolean,
): MealPlanRecord => ({
  id: row.id,
  scope: row.familyId === null ? "personal" : "family",
  canEdit: row.familyId === null || canEditFamily,
  planDate: formatPlanDate(row.planDate),
  notes: row.notes,
  version: row.version,
  items: row.items.map((item) => toMealPlanItemRecord(item, audience)),
});
