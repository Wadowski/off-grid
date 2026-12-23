// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findCachedNutritionOfVersions } from "../../infrastructure/nutrition/find-cached-nutrition-of-versions.js";
import type { MealRecord, MealSearchRecord } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

export const readNutritionOfMeals = async (
  db: ModuleDatabase,
  actorUserId: string,
  meals: readonly MealRecord[],
): Promise<MealSearchRecord[]> => {
  const cached = await findCachedNutritionOfVersions(
    db,
    meals.map((meal) => meal.currentVersion.id),
  );
  const records: MealSearchRecord[] = [];
  for (const meal of meals) {
    const { id, servings } = meal.currentVersion;
    const nutrition =
      cached.get(id) ??
      (await runAsActor(db, actorUserId, (tx) => computeVersionNutrition(tx, id, servings)));
    records.push({ ...meal, nutrition });
  }
  return records;
};
