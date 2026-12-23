// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toDayEnergy } from "./to-day-energy.js";
import type { FoodMealPlanItem } from "./types.js";

const item = (id: string, status = "planned") => ({ id, status }) as FoodMealPlanItem;

const full = { amountPerServing: 400, partial: false };

describe("toDayEnergy", () => {
  it("adds up the energy per serving of the day", () => {
    expect(toDayEnergy([item("a"), item("b")], { a: full, b: full })).toEqual({
      amount: 800,
      partial: false,
    });
  });

  it("leaves skipped meals out", () => {
    expect(toDayEnergy([item("a"), item("b", "skipped")], { a: full, b: full })).toEqual({
      amount: 400,
      partial: false,
    });
  });

  it("marks the total as partial when a meal has no value or a partial one", () => {
    expect(toDayEnergy([item("a"), item("b")], { a: full })?.partial).toBe(true);
    expect(toDayEnergy([item("a")], { a: { ...full, partial: true } })?.partial).toBe(true);
  });

  it("has no total when no meal has a known value", () => {
    expect(toDayEnergy([item("a")], {})).toBeUndefined();
    expect(toDayEnergy([], {})).toBeUndefined();
  });
});
