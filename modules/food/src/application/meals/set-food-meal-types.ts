// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { distinctTypeCodes } from "../../domain/meal-types/distinct-type-codes.js";
import { sameTypeCodes } from "../../domain/meal-types/same-type-codes.js";
import { publishMealTypesChanged } from "../../events/meals/publish-meal-types-changed.js";
import { countKnownMealTypes } from "../../infrastructure/meal-types/count-known-meal-types.js";
import { bumpFoodMealRowVersion } from "../../infrastructure/meals/bump-food-meal-row-version.js";
import { replaceFoodMealTypes } from "../../infrastructure/meals/replace-food-meal-types.js";
import type { MealRecord } from "../../types.js";
import { UnknownMealTypeError } from "../errors/unknown-meal-type-error.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMeal } from "./get-food-meal.js";
import { loadOwnedMeal } from "./load-owned-meal.js";

export const setFoodMealTypes = (
  db: ModuleDatabase,
  actorUserId: string,
  mealId: string,
  typeCodes: readonly string[],
): Promise<MealRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const existing = await loadOwnedMeal(tx, actorUserId, mealId);
    const codes = distinctTypeCodes(typeCodes);
    if (sameTypeCodes(existing.typeCodes, codes)) {
      return existing;
    }
    if ((await countKnownMealTypes(tx, codes)) !== codes.length) {
      throw new UnknownMealTypeError();
    }
    await replaceFoodMealTypes(tx, mealId, codes);
    await bumpFoodMealRowVersion(tx, mealId);
    const meal = await getFoodMeal(tx, mealId);
    await publishMealTypesChanged(tx, actorUserId, meal);
    return meal;
  });
