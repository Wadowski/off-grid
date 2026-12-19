// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toIngredientCategoryCode } from "./to-ingredient-category-code.js";

describe("toIngredientCategoryCode", () => {
  it("derives a lowercase snake case code and drops diacritics", () => {
    expect(toIngredientCategoryCode("Nuts and seeds")).toBe("nuts_and_seeds");
    expect(toIngredientCategoryCode("  Mięso  ")).toBe("mieso");
  });

  it("returns null when the name has no letters or digits", () => {
    expect(toIngredientCategoryCode("!!! ---")).toBeNull();
  });

  it("returns null when the code would start with a digit", () => {
    expect(toIngredientCategoryCode("2 kinds")).toBeNull();
  });
});
