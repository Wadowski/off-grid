// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findMealForPlan } from "../../infrastructure/meal-plans/find-meal-for-plan.js";
import { findMealPlanVersion } from "../../infrastructure/meal-plans/find-meal-plan-version.js";
import type { MealPlanItemVersionRow } from "../../types.js";
import { MealNotFoundError } from "../errors/meal-not-found-error.js";
import { MealPlanMealArchivedError } from "../errors/meal-plan-meal-archived-error.js";
import { MealPlanVersionUnknownError } from "../errors/meal-plan-version-unknown-error.js";

export const resolveMealVersionForPlan = async (
  tx: ModuleTransaction,
  mealId: string,
  requestedVersionNumber: number | undefined,
): Promise<MealPlanItemVersionRow> => {
  const meal = await findMealForPlan(tx, mealId);
  if (meal === null) {
    throw new MealNotFoundError();
  }
  if (meal.archivedAt !== null) {
    throw new MealPlanMealArchivedError();
  }
  const versionNumber = requestedVersionNumber ?? meal.currentVersion.versionNumber;
  const version = await findMealPlanVersion(tx, mealId, versionNumber);
  if (version === null) {
    throw new MealPlanVersionUnknownError();
  }
  return version;
};
