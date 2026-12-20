// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ingredientUpdatedV1 } from "@offgrid/contracts";
import type { EventBus } from "@offgrid/event-bus";
import type { ModuleDatabase } from "@offgrid/db";
import { recomputeNutritionForIngredient } from "../../application/nutrition/recompute-nutrition-for-ingredient.js";

export interface FoodSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export const registerNutritionSubscribers = (context: FoodSubscriberContext): void => {
  context.eventBus.subscribe({
    name: "food-meal-version-nutrition-from-ingredient-updated",
    event: ingredientUpdatedV1,
    runAs: "food",
    handler: (event) =>
      context.db.$transaction((tx) =>
        recomputeNutritionForIngredient(tx, event.payload.ingredientId),
      ),
  });
};
