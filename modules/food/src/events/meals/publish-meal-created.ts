// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealCreatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealRecord } from "../../types.js";
import { toMealCreatedPayload } from "./to-meal-created-payload.js";

export const publishMealCreated = (
  tx: ModuleTransaction,
  actorUserId: string,
  meal: MealRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealCreatedV1,
    { userId: actorUserId, familyId: null, sourceVersion: meal.version },
    toMealCreatedPayload(meal),
  );
