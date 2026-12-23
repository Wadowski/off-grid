// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FoodReferenceData } from "../food/types.js";
import { toMealNutritionView } from "./to-meal-nutrition-view.js";

const reference: FoodReferenceData = {
  nutrients: [
    { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
    { code: "protein", group: "macro", unit: "g", name: "Protein" },
    { code: "vitamin-d", group: "micro", unit: "ug", name: "Vitamin D" },
  ],
  allergens: [{ code: "gluten", name: "Gluten" }],
  dietTypes: [{ code: "vegan", name: "Vegan" }],
  categories: [],
};

const view = toMealNutritionView(
  {
    nutrients: [
      { code: "vitamin-d", amountPerServing: 0.456, partial: true },
      { code: "protein", amountPerServing: 32.4, partial: false },
      { code: "energy", amountPerServing: 759.6, partial: false },
      { code: "mystery", amountPerServing: 1, partial: false },
    ],
    allergenCodes: ["gluten", "unlisted"],
    dietTypeCodes: ["vegan"],
  },
  reference,
);

describe("toMealNutritionView", () => {
  it("lists macro nutrients in reference order with rounded amounts and units", () => {
    expect(view.macros).toEqual([
      { code: "energy", name: "Energy", amountLabel: "760", energy: true, partial: false },
      { code: "protein", name: "Protein", amountLabel: "32 g", energy: false, partial: false },
    ]);
  });

  it("keeps micro nutrients, their partial marker and any unknown nutrient", () => {
    expect(view.micros).toContainEqual({
      code: "vitamin-d",
      name: "Vitamin D",
      amountLabel: "0.46 µg",
      energy: false,
      partial: true,
    });
    expect(view.micros).toContainEqual(
      expect.objectContaining({ code: "mystery", name: "mystery" }),
    );
  });

  it("names allergens and diet types, keeping a code it does not know", () => {
    expect(view.allergens).toEqual(["Gluten", "unlisted"]);
    expect(view.dietTypes).toEqual(["Vegan"]);
  });
});
