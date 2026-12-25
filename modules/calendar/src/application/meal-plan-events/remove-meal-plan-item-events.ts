// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { removeSourceEvents } from "./remove-source-events.js";

export const removeMealPlanItemEvents = async (
  tx: ModuleTransaction,
  input: { readonly userId: string; readonly itemId: string },
): Promise<void> =>
  removeSourceEvents(
    tx,
    { sourceType: MEAL_PLAN_SOURCE_TYPE, sourceId: input.itemId, userId: input.userId },
    () => true,
  );
