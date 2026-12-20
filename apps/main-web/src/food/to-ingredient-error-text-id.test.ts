// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { describe, expect, it } from "vitest";
import { toCategoryErrorTextId } from "./to-category-error-text-id.js";
import { toIngredientErrorTextId } from "./to-ingredient-error-text-id.js";

describe("toIngredientErrorTextId", () => {
  it("explains a version conflict", () => {
    expect(toIngredientErrorTextId(new ApiError(409, "VERSION_CONFLICT", "x"))).toBe(
      "food.ingredients.errors.versionConflict",
    );
  });

  it("explains a refused edit by someone who is not the creator", () => {
    expect(toIngredientErrorTextId(new ApiError(403, "FORBIDDEN", "x"))).toBe(
      "food.ingredients.errors.forbidden",
    );
  });

  it("falls back to a generic save error", () => {
    expect(toIngredientErrorTextId(new Error("network"))).toBe(
      "food.ingredients.errors.saveFailed",
    );
  });
});

describe("toCategoryErrorTextId", () => {
  it("reports a name that already exists", () => {
    expect(toCategoryErrorTextId(new ApiError(409, "CONFLICT", "x"))).toBe(
      "food.ingredients.errors.categoryExists",
    );
  });
});
