// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanActor, MealPlanOwner } from "../../types.js";
import { ownersVisibleTo } from "../meal-plans/owners-visible-to.js";

export const listNutritionPlanOwners = (
  actor: MealPlanActor,
  memberUserId: string,
): MealPlanOwner[] => ownersVisibleTo(actor, memberUserId === actor.userId ? "all" : "family");
