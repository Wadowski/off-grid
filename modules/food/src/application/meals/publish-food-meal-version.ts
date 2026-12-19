// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { nextVersionNumber } from "../../domain/meals/next-version-number.js";
import { normalizeName } from "../../domain/names/normalize-name.js";
import { publishMealVersionPublished } from "../../events/meals/publish-meal-version-published.js";
import { insertFoodMealVersion } from "../../infrastructure/meals/insert-food-meal-version.js";
import { updateFoodMealCurrentVersion } from "../../infrastructure/meals/update-food-meal-current-version.js";
import type { MealPublishRequest, MealVersionRecord } from "../../types.js";
import { MealArchivedError } from "../errors/meal-archived-error.js";
import { MealVersionConflictError } from "../errors/meal-version-conflict-error.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMeal } from "./get-food-meal.js";
import { loadOwnedMeal } from "./load-owned-meal.js";
import { validateMealIngredients } from "./validate-meal-ingredients.js";

export const publishFoodMealVersion = (
  db: ModuleDatabase,
  actorUserId: string,
  mealId: string,
  request: MealPublishRequest,
): Promise<MealVersionRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const existing = await loadOwnedMeal(tx, actorUserId, mealId);
    if (existing.archivedAt !== null) {
      throw new MealArchivedError();
    }
    const currentNumber = existing.currentVersion.versionNumber;
    if (request.basedOnVersion !== currentNumber) {
      throw new MealVersionConflictError(currentNumber);
    }
    await validateMealIngredients(tx, request.content.ingredients);
    const versionId = randomUUID();
    const movedRows = await updateFoodMealCurrentVersion(
      tx,
      mealId,
      existing.version,
      versionId,
      normalizeName(request.content.title),
    );
    if (movedRows === 0) {
      throw new MealVersionConflictError(
        (await getFoodMeal(tx, mealId)).currentVersion.versionNumber,
      );
    }
    await insertFoodMealVersion(tx, {
      id: versionId,
      mealId,
      versionNumber: nextVersionNumber(currentNumber),
      content: request.content,
    });
    const meal = await getFoodMeal(tx, mealId);
    await publishMealVersionPublished(tx, actorUserId, meal);
    return meal.currentVersion;
  });
