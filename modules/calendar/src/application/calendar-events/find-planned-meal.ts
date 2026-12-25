// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findSourceLinkOfEvent } from "../../infrastructure/source-links/find-source-link-of-event.js";
import type { PlannedMeal } from "../../types.js";

export const findPlannedMeal = async (
  tx: ModuleTransaction,
  eventId: string,
): Promise<PlannedMeal | undefined> => {
  const link = await findSourceLinkOfEvent(tx, eventId);
  return link === null || link.plannedDate === null
    ? undefined
    : { itemId: link.sourceId, date: link.plannedDate };
};
