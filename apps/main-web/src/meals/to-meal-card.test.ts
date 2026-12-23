// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FoodMealSearchResult } from "../food/types.js";
import { toMealCard } from "./to-meal-card.js";

const meal = {
  id: "7f1c2d3e-0000-4000-8000-000000000001",
  currentVersionNumber: 3,
  currentVersion: { title: "Lentil soup", servings: 4, coverFileId: null },
  typeCodes: ["soups"],
  nutrition: {
    nutrients: [
      { code: "energy", amountPerServing: 320, partial: false },
      { code: "protein", amountPerServing: 18, partial: true },
    ],
    allergenCodes: [],
    dietTypeCodes: [],
  },
} as unknown as FoodMealSearchResult;

const mealTypes = [
  { code: "pasta", name: "Pasta" },
  { code: "soups", name: "Soups" },
];

describe("toMealCard", () => {
  it("takes the version, title, servings, cover and the names of the meal types", () => {
    expect(toMealCard(meal, mealTypes)).toMatchObject({
      mealId: meal.id,
      versionNumber: 3,
      title: "Lentil soup",
      servings: 4,
      coverFileId: null,
      typeNames: ["Soups"],
    });
  });

  it("keeps the partial marker and leaves out a nutrient that is unknown", () => {
    const card = toMealCard(meal, mealTypes);

    expect(card.protein).toEqual({ amountPerServing: 18, partial: true });
    expect(card.fat).toBeUndefined();
  });
});
