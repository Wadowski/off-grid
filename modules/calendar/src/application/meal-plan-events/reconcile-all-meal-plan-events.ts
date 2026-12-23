// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { findSourceLinkUserIds } from "../../infrastructure/source-links/find-source-link-user-ids.js";
import { reconcileMealPlanEvents } from "./reconcile-meal-plan-events.js";

const USER_PAGE_SIZE = 100;

// Runs the repair for every user that has meal-plan links, one user per transaction, so one
// failing user does not stop the others. Returns the number of events recreated.
export const reconcileAllMealPlanEvents = async (db: ModuleDatabase): Promise<number> => {
  let recreated = 0;
  let after: string | null = null;
  for (;;) {
    const userIds = await db.$transaction((tx) =>
      findSourceLinkUserIds(tx, {
        sourceType: MEAL_PLAN_SOURCE_TYPE,
        after,
        batch: USER_PAGE_SIZE,
      }),
    );
    if (userIds.length === 0) {
      return recreated;
    }
    for (const userId of userIds) {
      recreated += await db.$transaction((tx) => reconcileMealPlanEvents(tx, userId));
    }
    after = userIds[userIds.length - 1] ?? null;
    if (userIds.length < USER_PAGE_SIZE) {
      return recreated;
    }
  }
};
