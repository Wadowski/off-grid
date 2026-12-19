// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { parseNutrientAmount } from "./parse-nutrient-amount.js";

describe("parseNutrientAmount", () => {
  it("returns null for an empty field so the nutrient is not sent", () => {
    expect(parseNutrientAmount("   ")).toBeNull();
  });

  it("keeps zero as zero", () => {
    expect(parseNutrientAmount("0")).toBe(0);
  });

  it("accepts a decimal comma", () => {
    expect(parseNutrientAmount("13,5")).toBe(13.5);
  });

  it("refuses negative and non-numeric text", () => {
    expect(parseNutrientAmount("-1")).toBe("invalid");
    expect(parseNutrientAmount("abc")).toBe("invalid");
  });
});
