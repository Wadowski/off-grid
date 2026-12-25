// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNutritionView } from "./to-nutrition-view.js";
import type { FoodMemberNutrition, FoodReferenceData } from "./types.js";

const reference: FoodReferenceData = {
  nutrients: [
    { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
    { code: "protein", group: "macro", unit: "g", name: "Protein" },
    { code: "salt", group: "macro", unit: "g", name: "Salt" },
    { code: "iron", group: "micro", unit: "mg", name: "Iron" },
  ],
  allergens: [{ code: "milk", name: "Milk" }],
  dietTypes: [{ code: "vegan", name: "Vegan" }],
  categories: [],
};

const day = (date: string, amount: number | undefined, partial = false) => ({
  date,
  nutrients: amount === undefined ? [] : [{ code: "energy", amount, partial }],
  meals:
    amount === undefined
      ? []
      : [
          {
            itemId: date,
            mealId: "meal",
            foodType: "dinner" as const,
            startTime: "18:00",
            title: "Soup",
            servings: 1,
            energy: { amount, partial },
          },
        ],
});

const nutrition: FoodMemberNutrition = {
  member: "member",
  days: [day("2026-03-02", 1720), day("2026-03-03", 860, true), day("2026-03-04", undefined)],
  totals: [
    { code: "energy", amount: 2580, partial: true },
    { code: "salt", amount: 3, partial: false },
  ],
  daysWithMeals: 2,
  mealCount: 2,
  partialMeals: [{ date: "2026-03-03", title: "Soup" }],
  allergenCodes: ["milk"],
  dietTypes: [{ code: "vegan", mealCount: 1 }],
};

describe("toNutritionView", () => {
  const view = toNutritionView(nutrition, reference);

  it("formats the total and the average per day with meals", () => {
    expect(view.energy).toEqual({ text: "2,580 kcal", partial: true });
    expect(view.averageEnergy).toBe("1,290");
    expect(view.micros[0]).toMatchObject({
      name: "Salt",
      total: { text: "3.0 g" },
      average: { text: "1.5 g" },
    });
  });

  it("shows a missing value as unknown and never as zero", () => {
    expect(view.tiles[1]).toMatchObject({ name: "Protein", total: { text: undefined } });
    expect(view.micros[1]).toMatchObject({ name: "Iron", total: { text: undefined } });
  });

  it("sizes each day against the largest one", () => {
    expect(view.bars.map((bar) => [bar.ratio, bar.partial, bar.hasMeals])).toEqual([
      [1, false, true],
      [0.5, true, true],
      [0, false, false],
    ]);
    expect(view.bars[2]?.valueText).toBeUndefined();
  });

  it("names the allergens and diet types", () => {
    expect(view.allergens).toEqual(["Milk"]);
    expect(view.dietTypes).toEqual([{ name: "Vegan", mealCount: 1 }]);
  });
});
