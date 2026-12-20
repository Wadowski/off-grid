// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealRecord, MealRow } from "../../types.js";
import { toMealVersionRecord } from "./to-meal-version-record.js";

export const toMealRecord = (row: MealRow): MealRecord => ({
  id: row.id,
  createdBy: row.createdBy,
  forkedFrom: row.forkedFromVersion,
  archivedAt: row.archivedAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  version: row.version,
  currentVersion: toMealVersionRecord(row.currentVersion),
  typeCodes: row.mealTypes.map((mealType) => mealType.mealTypeCode).sort(),
});
