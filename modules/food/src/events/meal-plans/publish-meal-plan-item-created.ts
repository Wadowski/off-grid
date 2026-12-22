// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemCreatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayload } from "./to-meal-plan-item-payload.js";

export const publishMealPlanItemCreated = (
  tx: ModuleTransaction,
  actorUserId: string,
  item: MealPlanItemRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealPlanItemCreatedV1,
    { userId: actorUserId, familyId: null, sourceVersion: item.version },
    toMealPlanItemPayload(item),
  );
