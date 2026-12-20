// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  addFoodMealPlanItemRequestSchema,
  foodMealPlanRangeQuerySchema,
  moveFoodMealPlanItemRequestSchema,
  updateFoodMealPlanItemRequestSchema,
} from "./food-meal-plan-schemas.js";

const MEAL_ID = "5a0c2f3e-7d1b-4c8a-9e2f-3b4c5d6e7f80";

describe("food meal plan request schemas", () => {
  it("accepts a range of 62 days and refuses 63", () => {
    expect(
      foodMealPlanRangeQuerySchema.safeParse({ from: "2026-01-01", to: "2026-03-03" }).success,
    ).toBe(true);
    expect(
      foodMealPlanRangeQuerySchema.safeParse({ from: "2026-01-01", to: "2026-03-04" }).success,
    ).toBe(false);
  });

  it("refuses a range that ends before it starts", () => {
    expect(
      foodMealPlanRangeQuerySchema.safeParse({ from: "2026-03-02", to: "2026-03-01" }).success,
    ).toBe(false);
  });

  it("accepts an add with only a meal and a food type", () => {
    expect(
      addFoodMealPlanItemRequestSchema.safeParse({ mealId: MEAL_ID, foodType: "snack" }).success,
    ).toBe(true);
  });

  it("refuses an unknown food type and a start time out of range", () => {
    expect(
      addFoodMealPlanItemRequestSchema.safeParse({ mealId: MEAL_ID, foodType: "brunch" }).success,
    ).toBe(false);
    expect(
      addFoodMealPlanItemRequestSchema.safeParse({
        mealId: MEAL_ID,
        foodType: "lunch",
        startTime: "24:00",
      }).success,
    ).toBe(false);
  });

  it("refuses an update with no change besides the version", () => {
    expect(updateFoodMealPlanItemRequestSchema.safeParse({ version: 1 }).success).toBe(false);
    expect(
      updateFoodMealPlanItemRequestSchema.safeParse({ version: 1, status: "cooked" }).success,
    ).toBe(true);
  });

  it("refuses a move with no target", () => {
    expect(moveFoodMealPlanItemRequestSchema.safeParse({ version: 1 }).success).toBe(false);
    expect(
      moveFoodMealPlanItemRequestSchema.safeParse({ version: 1, date: "2026-03-05" }).success,
    ).toBe(true);
  });
});
