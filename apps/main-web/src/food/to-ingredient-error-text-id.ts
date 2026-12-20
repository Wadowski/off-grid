// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import type { IngredientErrorTextId } from "./types.js";

export const toIngredientErrorTextId = (error: unknown): IngredientErrorTextId => {
  if (!(error instanceof ApiError)) {
    return "food.ingredients.errors.saveFailed";
  }
  if (error.code === "VERSION_CONFLICT") {
    return "food.ingredients.errors.versionConflict";
  }
  if (error.code === "FORBIDDEN" || error.status === 403) {
    return "food.ingredients.errors.forbidden";
  }
  return "food.ingredients.errors.saveFailed";
};
