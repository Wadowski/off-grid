// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { EMPTY_DISCOVERY_FILTERS } from "./constants.js";
import { countActiveFilters } from "./count-active-filters.js";

describe("countActiveFilters", () => {
  it("does not count the title search", () => {
    expect(countActiveFilters({ ...EMPTY_DISCOVERY_FILTERS, query: "soup" })).toBe(0);
  });

  it("counts every selected chip and the prep time", () => {
    const filters = {
      query: "",
      typeCodes: ["dinner"],
      dietTypeCodes: ["vegan", "vegetarian"],
      allergenCodes: ["gluten"],
      maxPrepMinutes: 30,
    };

    expect(countActiveFilters(filters)).toBe(5);
  });
});
