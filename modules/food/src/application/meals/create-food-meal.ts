// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { normalizeName } from "../../domain/names/normalize-name.js";
import { publishMealCreated } from "../../events/meals/publish-meal-created.js";
import { insertFoodMeal } from "../../infrastructure/meals/insert-food-meal.js";
import { insertFoodMealVersion } from "../../infrastructure/meals/insert-food-meal-version.js";
import type { MealRecord, MealVersionContent } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMeal } from "./get-food-meal.js";
import { validateMealIngredients } from "./validate-meal-ingredients.js";

export const createFoodMeal = (
  db: ModuleDatabase,
  actorUserId: string,
  content: MealVersionContent,
): Promise<MealRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    await validateMealIngredients(tx, content.ingredients);
    const mealId = randomUUID();
    const versionId = randomUUID();
    await insertFoodMeal(tx, {
      id: mealId,
      createdBy: actorUserId,
      currentVersionId: versionId,
      forkedFromVersionId: null,
      titleKey: normalizeName(content.title),
    });
    await insertFoodMealVersion(tx, { id: versionId, mealId, versionNumber: 1, content });
    const meal = await getFoodMeal(tx, mealId);
    await publishMealCreated(tx, actorUserId, meal);
    return meal;
  });
