// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanActor, MealPlanOwner, MealPlanScopeFilter } from "../../types.js";
import { resolveMealPlanOwner } from "./resolve-meal-plan-owner.js";

export const ownersVisibleTo = (
  actor: MealPlanActor,
  scope: MealPlanScopeFilter,
): MealPlanOwner[] => {
  if (scope === "family") {
    return [resolveMealPlanOwner(actor, "family")];
  }
  const own = resolveMealPlanOwner(actor, "personal");
  return scope === "all" && actor.familyId !== null
    ? [own, resolveMealPlanOwner(actor, "family")]
    : [own];
};
