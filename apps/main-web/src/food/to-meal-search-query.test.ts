// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealSearchQuery } from "./to-meal-search-query.js";
import type { MealDiscoveryFilters } from "./types.js";

const noFilters: MealDiscoveryFilters = {
  query: "  ",
  typeCodes: [],
  dietTypeCodes: [],
  allergenCodes: [],
  maxPrepMinutes: undefined,
};

describe("toMealSearchQuery", () => {
  it("asks for the first page with no filter", () => {
    expect(toMealSearchQuery(noFilters, undefined)).toEqual({ limit: 25 });
  });

  it("sends the trimmed title, every filter and the cursor", () => {
    const query = toMealSearchQuery(
      {
        query: " soup ",
        typeCodes: ["soups"],
        dietTypeCodes: ["vegan"],
        allergenCodes: ["gluten"],
        maxPrepMinutes: 30,
      },
      "next-1",
    );

    expect(query).toEqual({
      q: "soup",
      type: ["soups"],
      diet: ["vegan"],
      excludeAllergen: ["gluten"],
      maxPrepMinutes: 30,
      limit: 25,
      cursor: "next-1",
    });
  });
});
