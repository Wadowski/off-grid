// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodLocale, MealRecord } from "../../types.js";
import { toMealVersionResponse } from "./to-meal-version-response.js";

export const toMealResponse = (meal: MealRecord, locale: FoodLocale) => ({
  id: meal.id,
  createdBy: meal.createdBy,
  forkedFrom: meal.forkedFrom,
  archivedAt: meal.archivedAt?.toISOString() ?? null,
  currentVersionNumber: meal.currentVersion.versionNumber,
  currentVersion: toMealVersionResponse(meal.currentVersion, locale),
  createdAt: meal.createdAt.toISOString(),
  updatedAt: meal.updatedAt.toISOString(),
  version: meal.version,
  typeCodes: meal.typeCodes,
});
