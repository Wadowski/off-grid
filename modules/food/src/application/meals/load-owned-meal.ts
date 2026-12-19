// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isMealOwner } from "../../domain/meals/is-meal-owner.js";
import type { MealRecord } from "../../types.js";
import { MealForbiddenError } from "../errors/meal-forbidden-error.js";
import { getFoodMeal } from "./get-food-meal.js";

export const loadOwnedMeal = async (
  tx: ModuleTransaction,
  actorUserId: string,
  id: string,
): Promise<MealRecord> => {
  const meal = await getFoodMeal(tx, id);
  if (!isMealOwner(meal.createdBy, actorUserId)) {
    throw new MealForbiddenError();
  }
  return meal;
};
