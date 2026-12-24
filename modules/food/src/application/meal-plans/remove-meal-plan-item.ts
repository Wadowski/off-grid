// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishMealPlanItemRemoved } from "../../events/meal-plans/publish-meal-plan-item-removed.js";
import { deleteMealPlanItemRow } from "../../infrastructure/meal-plans/delete-meal-plan-item-row.js";
import type { MealPlanActor } from "../../types.js";
import { toMealPlanOwner } from "../../infrastructure/meal-plans/to-meal-plan-owner.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";
import { loadMealPlanItem } from "./load-meal-plan-item.js";
import { requireEditAccess } from "./require-edit-access.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";

export const removeMealPlanItem = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  date: string,
  itemId: string,
): Promise<void> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const item = await loadMealPlanItem(tx, actor, date, itemId);
    await requireEditAccess(tx, actor, toMealPlanOwner(item));
    const lastState = await readMealPlanItemRecord(tx, actor, itemId);
    await deleteMealPlanItemRow(tx, itemId);
    await publishMealPlanItemRemoved(tx, lastState);
  });
