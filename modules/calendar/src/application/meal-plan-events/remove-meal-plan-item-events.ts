// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { deleteEvents } from "../../infrastructure/calendar-events/delete-events.js";
import {
  deleteSourceLinks,
  findSourceLinksOfSource,
  lockSourceLinks,
} from "../../infrastructure/source-links/index.js";

export const removeMealPlanItemEvents = async (
  tx: ModuleTransaction,
  input: { readonly userId: string; readonly itemId: string },
): Promise<void> => {
  await withUserContext(tx, input.userId);
  await lockSourceLinks(tx, {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: input.itemId,
    userId: input.userId,
  });
  const links = await findSourceLinksOfSource(tx, {
    sourceType: MEAL_PLAN_SOURCE_TYPE,
    sourceId: input.itemId,
    userId: input.userId,
  });
  await deleteEvents(
    tx,
    links.map((link) => link.eventId),
  );
  await deleteSourceLinks(tx, links);
};
