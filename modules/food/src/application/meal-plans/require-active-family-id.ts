// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanActor } from "../../types.js";
import { MealPlanFamilyRequiredError } from "../errors/meal-plan-family-required-error.js";

export const requireActiveFamilyId = (actor: MealPlanActor): string => {
  if (actor.familyId === null) {
    throw new MealPlanFamilyRequiredError();
  }
  return actor.familyId;
};
