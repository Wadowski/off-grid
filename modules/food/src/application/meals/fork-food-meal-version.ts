// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { normalizeName } from "../../domain/names/normalize-name.js";
import { publishMealCreated } from "../../events/meals/publish-meal-created.js";
import { insertFoodMeal } from "../../infrastructure/meals/insert-food-meal.js";
import { insertFoodMealVersion } from "../../infrastructure/meals/insert-food-meal-version.js";
import type { MealRecord } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMeal } from "./get-food-meal.js";
import { getFoodMealVersion } from "./get-food-meal-version.js";

export const forkFoodMealVersion = (
  db: ModuleDatabase,
  actorUserId: string,
  sourceMealId: string,
  sourceVersionNumber: number,
): Promise<MealRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const source = await getFoodMealVersion(tx, sourceMealId, sourceVersionNumber);
    const mealId = randomUUID();
    const versionId = randomUUID();
    await insertFoodMeal(tx, {
      id: mealId,
      createdBy: actorUserId,
      currentVersionId: versionId,
      forkedFromVersionId: source.id,
      titleKey: normalizeName(source.title),
    });
    await insertFoodMealVersion(tx, { id: versionId, mealId, versionNumber: 1, content: source });
    const meal = await getFoodMeal(tx, mealId);
    await publishMealCreated(tx, actorUserId, meal);
    return meal;
  });
