// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealArchivedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealRecord } from "../../types.js";
import { toMealArchivedPayload } from "./to-meal-archived-payload.js";

export const publishMealArchived = (
  tx: ModuleTransaction,
  actorUserId: string,
  meal: MealRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealArchivedV1,
    { userId: actorUserId, familyId: null, sourceVersion: meal.version },
    toMealArchivedPayload(meal),
  );
