// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toPlannedEnergy } from "./to-planned-energy.js";
import type { FoodMealSearchResult, PlannerMeal } from "./types.js";

export const toPlannerMeal = ({
  id,
  currentVersion,
  nutrition,
}: FoodMealSearchResult): PlannerMeal => {
  const { prepMinutes, cookMinutes } = currentVersion;
  return {
    id,
    title: currentVersion.title,
    servings: currentVersion.servings,
    energy: toPlannedEnergy(nutrition.nutrients),
    minutes:
      prepMinutes === null && cookMinutes === null
        ? undefined
        : (prepMinutes ?? 0) + (cookMinutes ?? 0),
  };
};
