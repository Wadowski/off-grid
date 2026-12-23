// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toStoredIngredientQuantity } from "./to-stored-ingredient-quantity.js";

describe("toStoredIngredientQuantity", () => {
  it("converts tablespoons to millilitres with four decimals", () => {
    expect(toStoredIngredientQuantity(2, "tbsp")).toBe(29.5735);
  });

  it("converts ounces to grams", () => {
    expect(toStoredIngredientQuantity(1, "oz")).toBe(28.3495);
  });

  it.each([0, -1, Number.NaN, 0.00001])("rejects %s as not a quantity", (quantity) => {
    expect(toStoredIngredientQuantity(quantity, "g")).toBeUndefined();
  });

  it("rejects a quantity above the largest one the server accepts", () => {
    expect(toStoredIngredientQuantity(100_000, "kg")).toBeUndefined();
  });
});
