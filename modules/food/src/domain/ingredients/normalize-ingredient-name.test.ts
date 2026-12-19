// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { normalizeIngredientName } from "./normalize-ingredient-name.js";

describe("normalizeIngredientName", () => {
  it("lowercases, trims and collapses spaces", () => {
    expect(normalizeIngredientName("  Rolled   OATS ")).toBe("rolled oats");
  });

  it("lowercases Polish letters", () => {
    expect(normalizeIngredientName("Żurek")).toBe("żurek");
  });
});
