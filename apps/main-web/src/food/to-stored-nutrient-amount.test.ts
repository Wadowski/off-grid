// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toStoredNutrientAmount } from "./to-stored-nutrient-amount.js";

describe("toStoredNutrientAmount", () => {
  it("converts one ounce of a mass nutrient to grams", () => {
    expect(toStoredNutrientAmount(1, "oz", "g")).toBeCloseTo(28.3495, 4);
  });

  it("converts milligrams and micrograms to the grams a nutrient is stored in", () => {
    expect(toStoredNutrientAmount(250, "mg", "g")).toBeCloseTo(0.25, 9);
    expect(toStoredNutrientAmount(500, "ug", "mg")).toBeCloseTo(0.5, 9);
  });

  it("keeps the amount when the display unit is already the stored unit", () => {
    expect(toStoredNutrientAmount(12.5, "g", "g")).toBe(12.5);
  });

  it("keeps energy as entered, since kcal has no display unit choice", () => {
    expect(toStoredNutrientAmount(280, "kcal", "kcal")).toBe(280);
  });
});
