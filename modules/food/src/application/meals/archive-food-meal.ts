// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishMealArchived } from "../../events/meals/publish-meal-archived.js";
import { archiveFoodMealRow } from "../../infrastructure/meals/archive-food-meal-row.js";
import type { MealRecord } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { getFoodMeal } from "./get-food-meal.js";
import { loadOwnedMeal } from "./load-owned-meal.js";

export const archiveFoodMeal = (
  db: ModuleDatabase,
  actorUserId: string,
  id: string,
): Promise<MealRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const existing = await loadOwnedMeal(tx, actorUserId, id);
    if (existing.archivedAt !== null) {
      return existing;
    }
    const archivedRows = await archiveFoodMealRow(tx, id);
    const meal = await getFoodMeal(tx, id);
    if (archivedRows === 1) {
      await publishMealArchived(tx, actorUserId, meal);
    }
    return meal;
  });
