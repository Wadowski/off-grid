// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealTypesChangedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealRecord } from "../../types.js";
import { toMealTypesChangedPayload } from "./to-meal-types-changed-payload.js";

export const publishMealTypesChanged = (
  tx: ModuleTransaction,
  actorUserId: string,
  meal: MealRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealTypesChangedV1,
    { userId: actorUserId, familyId: null, sourceVersion: meal.version },
    toMealTypesChangedPayload(meal),
  );
