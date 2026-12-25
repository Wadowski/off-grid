// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isMyMeal } from "./is-my-meal.js";
import type { FoodMealPlanItem } from "./types.js";

const eatenBy = (...userIds: string[]) =>
  ({
    everyone: false,
    assignees: userIds.map((userId) => ({ userId })),
  }) as unknown as FoodMealPlanItem;

const eatenByEveryone = { everyone: true, assignees: [] } as unknown as FoodMealPlanItem;

describe("isMyMeal", () => {
  it("is true only when the person is among the assignees", () => {
    expect(isMyMeal(eatenBy("me", "other"), "me")).toBe(true);
    expect(isMyMeal(eatenBy("other"), "me")).toBe(false);
  });

  it("is true for a meal planned for everyone, which names no one", () => {
    expect(isMyMeal(eatenByEveryone, "me")).toBe(true);
  });

  it("is false once everyone assigned to a meal has left", () => {
    expect(isMyMeal(eatenBy(), "me")).toBe(false);
  });
});
