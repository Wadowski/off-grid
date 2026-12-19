// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  createFoodMealTypeRequestSchema,
  foodMealTypeListSchema,
  setFoodMealTypesRequestSchema,
} from "./food-meal-type-schemas.js";

describe("createFoodMealTypeRequestSchema", () => {
  it("trims the name", () => {
    expect(createFoodMealTypeRequestSchema.parse({ name: "  Tapas " })).toEqual({ name: "Tapas" });
  });

  it.each([
    ["an empty name", { name: "  " }],
    ["a name longer than 60 characters", { name: "x".repeat(61) }],
    ["an extra field", { name: "Tapas", code: "tapas" }],
  ])("refuses %s", (_label, body) => {
    expect(createFoodMealTypeRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("setFoodMealTypesRequestSchema", () => {
  it("accepts a set of codes, including an empty set", () => {
    expect(setFoodMealTypesRequestSchema.parse({ typeCodes: ["pasta", "vegetarian"] })).toEqual({
      typeCodes: ["pasta", "vegetarian"],
    });
    expect(setFoodMealTypesRequestSchema.parse({ typeCodes: [] })).toEqual({ typeCodes: [] });
  });

  it.each([
    ["a code with capitals", { typeCodes: ["Pasta"] }],
    ["more than twenty codes", { typeCodes: Array.from({ length: 21 }, (_v, i) => `t${i}`) }],
    ["a missing list", {}],
  ])("refuses %s", (_label, body) => {
    expect(setFoodMealTypesRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("foodMealTypeListSchema", () => {
  it("is a bare list of codes with names", () => {
    expect(foodMealTypeListSchema.parse([{ code: "soups", name: "Soups" }])).toEqual([
      { code: "soups", name: "Soups" },
    ]);
  });
});
