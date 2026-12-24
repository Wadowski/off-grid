// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanItemPrepStep } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { PREP_SUB_KEY_PREFIX } from "../../constants.js";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { deleteEvents } from "../../infrastructure/calendar-events/delete-events.js";
import {
  deleteSourceLinks,
  findSourceLinksOfSource,
} from "../../infrastructure/source-links/index.js";
import type { MealPlanPrepContext } from "../../types.js";
import { mealPlanPrepSubKey } from "./meal-plan-prep-sub-key.js";
import { syncMealPlanPrepStepEvent } from "./sync-meal-plan-prep-step-event.js";

export const syncMealPlanPrepEvents = async (
  tx: ModuleTransaction,
  context: MealPlanPrepContext,
  steps: readonly MealPlanItemPrepStep[],
): Promise<void> => {
  const links = await findSourceLinksOfSource(tx, {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: context.itemId,
    userId: context.userId,
  });
  const prepLinks = new Map(
    links
      .filter((link) => link.subKey.startsWith(PREP_SUB_KEY_PREFIX))
      .map((link) => [link.subKey, link]),
  );
  for (const step of steps) {
    const subKey = mealPlanPrepSubKey(context.mealVersionId, step.position);
    await syncMealPlanPrepStepEvent(tx, context, step, prepLinks.get(subKey));
    prepLinks.delete(subKey);
  }
  const dropped = [...prepLinks.values()];
  await deleteEvents(
    tx,
    dropped.map((link) => link.eventId),
  );
  await deleteSourceLinks(tx, dropped);
};
