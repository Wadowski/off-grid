// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { IngredientErrorTextId } from "./types.js";

export const toCategoryErrorTextId = (error: unknown): IngredientErrorTextId => {
  if (error instanceof ApiError && error.status === 409) {
    return "food.ingredients.errors.categoryExists";
  }
  if (error instanceof ApiError && error.status === 400) {
    return "food.ingredients.errors.categoryInvalid";
  }
  return "food.ingredients.errors.saveFailed";
};
