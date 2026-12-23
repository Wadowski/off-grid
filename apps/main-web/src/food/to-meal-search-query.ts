// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealSearchQuery } from "@offgrid/contracts";
import { FOOD_PAGE_SIZE } from "./constants.js";
import type { MealDiscoveryFilters } from "./types.js";

export const toMealSearchQuery = (
  { query, typeCodes, dietTypeCodes, allergenCodes, maxPrepMinutes }: MealDiscoveryFilters,
  cursor: string | undefined,
): FoodMealSearchQuery => {
  const trimmedQuery = query.trim();
  return {
    q: trimmedQuery === "" ? undefined : trimmedQuery,
    type: typeCodes.length === 0 ? undefined : [...typeCodes],
    diet: dietTypeCodes.length === 0 ? undefined : [...dietTypeCodes],
    excludeAllergen: allergenCodes.length === 0 ? undefined : [...allergenCodes],
    maxPrepMinutes,
    limit: FOOD_PAGE_SIZE,
    cursor,
  };
};
