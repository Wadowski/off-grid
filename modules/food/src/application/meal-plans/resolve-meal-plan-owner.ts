// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanActor, MealPlanOwner, MealPlanScope } from "../../types.js";
import { requireActiveFamilyId } from "./require-active-family-id.js";

export const resolveMealPlanOwner = (actor: MealPlanActor, scope: MealPlanScope): MealPlanOwner =>
  scope === "personal"
    ? { userId: actor.userId, familyId: null }
    : { userId: null, familyId: requireActiveFamilyId(actor) };
