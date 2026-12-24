// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toPlannerMeal } from "./to-planner-meal.js";
import type { FoodMealSearchResult } from "./types.js";

const resultWith = (prepMinutes: number | null, cookMinutes: number | null) =>
  ({
    id: "meal",
    currentVersion: { title: "Porridge", servings: 2, prepMinutes, cookMinutes },
    nutrition: { nutrients: [] },
  }) as unknown as FoodMealSearchResult;

describe("toPlannerMeal", () => {
  it("has no minutes when neither time is known", () => {
    expect(toPlannerMeal(resultWith(null, null)).minutes).toBeUndefined();
  });

  it("counts a missing time as zero", () => {
    expect(toPlannerMeal(resultWith(5, null)).minutes).toBe(5);
    expect(toPlannerMeal(resultWith(null, 10)).minutes).toBe(10);
  });
});
