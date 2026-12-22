// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { mealPlanEventTitle } from "./meal-plan-event-title.js";

describe("mealPlanEventTitle", () => {
  it("prefixes the meal title with the capitalised food type", () => {
    expect(mealPlanEventTitle("breakfast", "Porridge")).toBe("Breakfast: Porridge");
  });
});
