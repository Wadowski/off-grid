// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isMyMeal } from "./is-my-meal.js";
import type { FoodMealPlanItem } from "./types.js";

const eatenBy = (...userIds: string[]) =>
  ({ assignees: userIds.map((userId) => ({ userId })) }) as unknown as FoodMealPlanItem;

describe("isMyMeal", () => {
  it("is true only when the person is among the assignees", () => {
    expect(isMyMeal(eatenBy("me", "other"), "me")).toBe(true);
    expect(isMyMeal(eatenBy("other"), "me")).toBe(false);
    expect(isMyMeal(eatenBy(), "me")).toBe(false);
  });
});
