// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findMealPlanItem } from "../../infrastructure/meal-plans/find-meal-plan-item.js";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import type { MealPlanActor, MealPlanItemRow } from "../../types.js";
import { MealPlanItemNotFoundError } from "../errors/meal-plan-item-not-found-error.js";
import { ownersVisibleTo } from "./owners-visible-to.js";

export const loadMealPlanItem = async (
  tx: ModuleTransaction,
  actor: MealPlanActor,
  date: string,
  itemId: string,
): Promise<MealPlanItemRow> => {
  const item = await findMealPlanItem(
    tx,
    ownersVisibleTo(actor, "all"),
    parsePlanDate(date),
    itemId,
  );
  if (item === null) {
    throw new MealPlanItemNotFoundError();
  }
  return item;
};
