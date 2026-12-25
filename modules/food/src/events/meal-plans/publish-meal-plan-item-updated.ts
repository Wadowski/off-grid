// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemUpdatedV3 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayloadV3 } from "./to-meal-plan-item-payload-v3.js";

export const publishMealPlanItemUpdated = (
  tx: ModuleTransaction,
  item: MealPlanItemRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealPlanItemUpdatedV3,
    { ...item.owner, sourceVersion: item.version },
    toMealPlanItemPayloadV3(item),
  );
