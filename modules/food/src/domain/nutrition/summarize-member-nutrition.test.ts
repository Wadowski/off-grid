// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { PlannedMealNutrition } from "../../types.js";
import { summarizeMemberNutrition } from "./summarize-member-nutrition.js";

const MACROS = ["energy", "protein"];
const RANGE = { from: "2026-03-02", to: "2026-03-04" };

const nutrient = (code: string, amountPerServing: number, partial = false) => ({
  code,
  amountPerServing,
  partial,
});

const meal = (
  overrides: Partial<PlannedMealNutrition> & {
    nutrients?: ReturnType<typeof nutrient>[];
    allergenCodes?: string[];
    dietTypeCodes?: string[];
  } = {},
): PlannedMealNutrition => {
  const {
    nutrients = [nutrient("energy", 100), nutrient("protein", 10)],
    allergenCodes = [],
    dietTypeCodes = [],
    ...rest
  } = overrides;
  return {
    date: "2026-03-02",
    itemId: "item-1",
    mealId: "meal-1",
    mealVersionId: "version-1",
    versionServings: 1,
    foodType: "dinner",
    startTime: "18:00",
    title: "Soup",
    servings: 1,
    nutrition: { nutrients, allergenCodes, dietTypeCodes },
    ...rest,
  };
};

describe("summarizeMemberNutrition", () => {
  it("lists every date of the range, empty ones without totals", () => {
    const summary = summarizeMemberNutrition(RANGE, [], MACROS);

    expect(summary.days).toEqual(
      ["2026-03-02", "2026-03-03", "2026-03-04"].map((date) => ({
        date,
        nutrients: [],
        meals: [],
      })),
    );
    expect(summary).toMatchObject({ totals: [], daysWithMeals: 0, mealCount: 0 });
  });

  it("multiplies each meal by the member's servings and adds the days up", () => {
    const summary = summarizeMemberNutrition(
      RANGE,
      [meal({ servings: 2 }), meal({ itemId: "item-2", date: "2026-03-04", servings: 0.5 })],
      MACROS,
    );

    expect(summary.days.map((day) => day.nutrients[0]?.amount)).toEqual([200, undefined, 50]);
    expect(summary.totals).toEqual([
      { code: "energy", amount: 250, partial: false },
      { code: "protein", amount: 25, partial: false },
    ]);
    expect(summary).toMatchObject({ daysWithMeals: 2, mealCount: 2 });
  });

  it("orders the meals of a day by start time and gives each its energy", () => {
    const summary = summarizeMemberNutrition(
      RANGE,
      [
        meal({ title: "Late" }),
        meal({ itemId: "item-2", title: "Early", startTime: "08:00", nutrients: [] }),
      ],
      MACROS,
    );

    expect(summary.days[0]?.meals.map((one) => [one.title, one.energy])).toEqual([
      ["Early", null],
      ["Late", { amount: 100, partial: false }],
    ]);
  });

  it("marks a total partial when a meal lacks the value or has only part of it", () => {
    const summary = summarizeMemberNutrition(
      RANGE,
      [
        meal(),
        meal({ itemId: "item-2", title: "No protein", nutrients: [nutrient("energy", 50)] }),
        meal({
          itemId: "item-3",
          title: "Part of salt",
          nutrients: [nutrient("energy", 1), nutrient("protein", 1), nutrient("salt", 2, true)],
        }),
      ],
      MACROS,
    );

    expect(summary.totals).toEqual([
      { code: "energy", amount: 151, partial: false },
      { code: "protein", amount: 11, partial: true },
      { code: "salt", amount: 2, partial: true },
    ]);
    expect(summary.partialMeals).toEqual([{ date: "2026-03-02", title: "No protein" }]);
  });

  it("lists every allergen once and counts the meals that fit each diet type", () => {
    const summary = summarizeMemberNutrition(
      RANGE,
      [
        meal({ allergenCodes: ["milk", "gluten"], dietTypeCodes: ["vegetarian", "vegan"] }),
        meal({ itemId: "item-2", allergenCodes: ["milk"], dietTypeCodes: ["vegetarian"] }),
      ],
      MACROS,
    );

    expect(summary.allergenCodes).toEqual(["gluten", "milk"]);
    expect(summary.dietTypes).toEqual([
      { code: "vegan", mealCount: 1 },
      { code: "vegetarian", mealCount: 2 },
    ]);
  });
});
