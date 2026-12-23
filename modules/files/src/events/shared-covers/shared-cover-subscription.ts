// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mealCreatedV1, mealVersionPublishedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { MealCoverDelivery } from "../../types.js";
import { recordSharedCover } from "../../application/shared-covers/record-shared-cover.js";

export const sharedCoverSubscription = (db: ModuleDatabase) => ({
  name: "files-shared-cover-from-meals",
  events: [mealCreatedV1, mealVersionPublishedV1] as const,
  runAs: "files",
  handler: async ({ userId, payload }: MealCoverDelivery) => {
    if (
      userId === null ||
      payload.coverFileId === null ||
      ("forkedFrom" in payload && payload.forkedFrom)
    ) {
      return;
    }
    await recordSharedCover(db, {
      userId,
      fileId: payload.coverFileId,
      mealId: payload.mealId,
      mealVersionNumber: payload.versionNumber,
      sourceVersion: payload.version,
    });
  },
});
