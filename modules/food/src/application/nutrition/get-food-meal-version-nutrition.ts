// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { ComputedMealVersionNutrition } from "../../domain/nutrition/compute-meal-version-nutrition.js";
import { findCachedVersionNutrition } from "../../infrastructure/nutrition/find-cached-version-nutrition.js";
import { getFoodMealVersion } from "../meals/get-food-meal-version.js";
import { runAsActor } from "../run-as-actor.js";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

// Returns the cached nutrition, computing and storing it first when the version has no cache yet.
export const getFoodMealVersionNutrition = (
  db: ModuleDatabase,
  actorUserId: string,
  mealId: string,
  versionNumber: number,
): Promise<ComputedMealVersionNutrition> =>
  runAsActor(db, actorUserId, async (tx) => {
    const version = await getFoodMealVersion(tx, mealId, versionNumber);
    const cached = await findCachedVersionNutrition(tx, version.id);
    if (cached !== null) {
      return cached;
    }
    return computeVersionNutrition(tx, version.id, version.servings);
  });
