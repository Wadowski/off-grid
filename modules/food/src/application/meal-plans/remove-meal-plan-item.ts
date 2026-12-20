// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishMealPlanItemRemoved } from "../../events/meal-plans/publish-meal-plan-item-removed.js";
import { deleteMealPlanItemRow } from "../../infrastructure/meal-plans/delete-meal-plan-item-row.js";
import { runAsActor } from "../run-as-actor.js";
import { loadMealPlanItem } from "./load-meal-plan-item.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";

export const removeMealPlanItem = (
  db: ModuleDatabase,
  actorUserId: string,
  date: string,
  itemId: string,
): Promise<void> =>
  runAsActor(db, actorUserId, async (tx) => {
    await loadMealPlanItem(tx, actorUserId, date, itemId);
    const lastState = await readMealPlanItemRecord(tx, itemId);
    await deleteMealPlanItemRow(tx, itemId);
    await publishMealPlanItemRemoved(tx, actorUserId, lastState);
  });
