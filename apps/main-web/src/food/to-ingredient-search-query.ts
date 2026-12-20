// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredientSearchQuery } from "@offgrid/contracts";
import { FOOD_PAGE_SIZE } from "./constants.js";
import type { IngredientSearchInput } from "./types.js";

export const toIngredientSearchQuery = (
  { query, categoryCode }: IngredientSearchInput,
  cursor: string | undefined,
): FoodIngredientSearchQuery => {
  const trimmedQuery = query.trim();
  return {
    q: trimmedQuery === "" ? undefined : trimmedQuery,
    category: categoryCode === "" ? undefined : categoryCode,
    limit: FOOD_PAGE_SIZE,
    cursor,
  };
};
