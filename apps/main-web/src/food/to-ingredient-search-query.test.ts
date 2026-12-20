// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toIngredientSearchQuery } from "./to-ingredient-search-query.js";

describe("toIngredientSearchQuery", () => {
  it("leaves out an empty search and an all-categories filter", () => {
    expect(toIngredientSearchQuery({ query: "  ", categoryCode: "" }, undefined)).toEqual({
      q: undefined,
      category: undefined,
      limit: 25,
      cursor: undefined,
    });
  });

  it("trims the search and passes the category and cursor", () => {
    expect(toIngredientSearchQuery({ query: " oat ", categoryCode: "grains" }, "next")).toEqual({
      q: "oat",
      category: "grains",
      limit: 25,
      cursor: "next",
    });
  });
});
