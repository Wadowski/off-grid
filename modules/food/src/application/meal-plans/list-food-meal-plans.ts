// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { resolvePlanAccess } from "../../domain/meal-plans/resolve-plan-access.js";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { findMealPlansInRange } from "../../infrastructure/meal-plans/find-meal-plans-in-range.js";
import { findPlanAccess } from "../../infrastructure/meal-plans/find-plan-access.js";
import { toMealPlanRecord } from "../../infrastructure/meal-plans/to-meal-plan-record.js";
import type { MealPlanActor, MealPlanRecord, MealPlanScopeFilter } from "../../types.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";
import { loadMealPlanAudience } from "./load-meal-plan-audience.js";
import { ownersVisibleTo } from "./owners-visible-to.js";

export const listFoodMealPlans = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  range: { readonly from: string; readonly to: string; readonly scope: MealPlanScopeFilter },
): Promise<MealPlanRecord[]> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const rows = await findMealPlansInRange(
      tx,
      ownersVisibleTo(actor, range.scope),
      parsePlanDate(range.from),
      parsePlanDate(range.to),
    );
    const canEditFamily =
      actor.familyId !== null &&
      resolvePlanAccess(await findPlanAccess(tx, actor.familyId, actor.userId)) === "edit";
    const audience = await loadMealPlanAudience(tx, actor);
    return rows.map((row) => toMealPlanRecord(row, audience, canEditFamily));
  });
