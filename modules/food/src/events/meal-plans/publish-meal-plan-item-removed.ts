// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealPlanItemRemovedV2 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayload } from "./to-meal-plan-item-payload.js";

export const publishMealPlanItemRemoved = (
  tx: ModuleTransaction,
  item: MealPlanItemRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealPlanItemRemovedV2,
    { ...item.owner, sourceVersion: item.version },
    { ...toMealPlanItemPayload(item), assigneeUserIds: [...item.assigneeUserIds] },
  );
