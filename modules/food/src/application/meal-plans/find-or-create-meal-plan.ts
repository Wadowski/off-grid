// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import { isUniqueViolation } from "../../domain/is-unique-violation.js";
import { findMealPlanByDate } from "../../infrastructure/meal-plans/find-meal-plan-by-date.js";
import { insertMealPlan } from "../../infrastructure/meal-plans/insert-meal-plan.js";
import { MealPlanRaceError } from "../errors/meal-plan-race-error.js";

export const findOrCreateMealPlan = async (
  tx: ModuleTransaction,
  userId: string,
  planDate: Date,
): Promise<string> => {
  const existing = await findMealPlanByDate(tx, userId, planDate);
  if (existing !== null) {
    return existing.id;
  }
  const id = randomUUID();
  try {
    await insertMealPlan(tx, { id, userId, planDate });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new MealPlanRaceError();
    }
    throw error;
  }
  return id;
};
