// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { mealPlanPrepTitle } from "./meal-plan-prep-title.js";

const title = (mealTitle: string, isOverdue = false) =>
  mealPlanPrepTitle({ prepLabel: "Soak oats", foodType: "breakfast", mealTitle, isOverdue });

describe("mealPlanPrepTitle", () => {
  it("names the step, the food type and the meal", () => {
    expect(title("Porridge")).toBe("Soak oats for breakfast: Porridge");
  });

  it("marks an overdue step", () => {
    expect(title("Porridge", true)).toBe("Start now: Soak oats for breakfast: Porridge");
  });

  it("cuts a long title to 200 characters", () => {
    expect(title("x".repeat(300), true)).toHaveLength(200);
  });

  it("does not leave half of a surrogate pair at the cut", () => {
    const head = "Soak oats for breakfast: ".length;
    expect(title(`${"x".repeat(199 - head)}\u{1F600}`)).toHaveLength(199);
  });
});
