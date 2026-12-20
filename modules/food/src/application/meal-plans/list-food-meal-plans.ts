// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { findMealPlansInRange } from "../../infrastructure/meal-plans/find-meal-plans-in-range.js";
import { toMealPlanRecord } from "../../infrastructure/meal-plans/to-meal-plan-record.js";
import type { MealPlanRecord } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";

export const listFoodMealPlans = (
  db: ModuleDatabase,
  actorUserId: string,
  from: string,
  to: string,
): Promise<MealPlanRecord[]> =>
  runAsActor(db, actorUserId, async (tx) => {
    const rows = await findMealPlansInRange(
      tx,
      actorUserId,
      parsePlanDate(from),
      parsePlanDate(to),
    );
    return rows.map(toMealPlanRecord);
  });
