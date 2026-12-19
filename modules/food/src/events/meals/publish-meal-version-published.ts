// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealVersionPublishedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { MealRecord } from "../../types.js";
import { toMealVersionSnapshotPayload } from "./to-meal-version-snapshot-payload.js";

export const publishMealVersionPublished = (
  tx: ModuleTransaction,
  actorUserId: string,
  meal: MealRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    mealVersionPublishedV1,
    { userId: actorUserId, familyId: null, sourceVersion: meal.version },
    toMealVersionSnapshotPayload(meal),
  );
