// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemCreatedV2 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayloadV2 } from "./to-meal-plan-item-payload-v2.js";

export const publishMealPlanItemCreated = (
  tx: ModuleTransaction,
  actorUserId: string,
  item: MealPlanItemRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealPlanItemCreatedV2,
    { userId: actorUserId, familyId: null, sourceVersion: item.version },
    toMealPlanItemPayloadV2(item),
  );
