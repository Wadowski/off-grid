// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  createFoodMealRequestSchema,
  foodMealSearchQuerySchema,
  foodMealVersionParamsSchema,
  publishFoodMealVersionRequestSchema,
} from "./food-meal-schemas.js";

const ingredientId = "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11";

const validCreate = {
  title: "Porridge",
  servings: 2,
  ingredients: [{ ingredientId, quantity: 50 }],
};

describe("createFoodMealRequestSchema", () => {
  it("accepts a title, servings and one ingredient, and defaults optional to false", () => {
    expect(createFoodMealRequestSchema.parse(validCreate)).toEqual({
      ...validCreate,
      ingredients: [{ ingredientId, quantity: 50, optional: false }],
    });
  });

  it("accepts every field", () => {
    const full = {
      title: "Porridge",
      description: "Warm oats",
      servings: 4,
      prepMinutes: 5,
      cookMinutes: 10,
      difficulty: "easy",
      coverFileId: ingredientId,
      ingredients: [{ ingredientId, quantity: 0.5, note: "rolled", optional: true }],
      translations: { pl: { title: "Owsianka", description: "Ciepła" } },
    };

    expect(createFoodMealRequestSchema.parse(full)).toEqual(full);
  });

  it("trims the title", () => {
    expect(createFoodMealRequestSchema.parse({ ...validCreate, title: "  Porridge " }).title).toBe(
      "Porridge",
    );
  });

  it.each([
    ["an empty title", { ...validCreate, title: "  " }],
    ["no ingredients", { ...validCreate, ingredients: [] }],
    [
      "too many ingredients",
      {
        ...validCreate,
        ingredients: Array.from({ length: 201 }, () => ({ ingredientId, quantity: 1 })),
      },
    ],
    ["zero servings", { ...validCreate, servings: 0 }],
    ["fractional servings", { ...validCreate, servings: 1.5 }],
    ["a negative prep time", { ...validCreate, prepMinutes: -1 }],
    ["an unknown difficulty", { ...validCreate, difficulty: "impossible" }],
    ["a cover that is not a uuid", { ...validCreate, coverFileId: "cover" }],
    ["a zero quantity", { ...validCreate, ingredients: [{ ingredientId, quantity: 0 }] }],
    [
      "an infinite quantity",
      { ...validCreate, ingredients: [{ ingredientId, quantity: Infinity }] },
    ],
    [
      "an ingredient id that is not a uuid",
      { ...validCreate, ingredients: [{ ingredientId: "x", quantity: 1 }] },
    ],
    ["a locale other than en and pl", { ...validCreate, translations: { de: { title: "Brei" } } }],
    ["an extra field", { ...validCreate, createdBy: ingredientId }],
  ])("refuses %s", (_label, body) => {
    expect(createFoodMealRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("publishFoodMealVersionRequestSchema", () => {
  it("needs the version it is based on", () => {
    expect(publishFoodMealVersionRequestSchema.safeParse(validCreate).success).toBe(false);
    expect(
      publishFoodMealVersionRequestSchema.safeParse({ ...validCreate, basedOnVersion: 1 }).success,
    ).toBe(true);
    expect(
      publishFoodMealVersionRequestSchema.safeParse({ ...validCreate, basedOnVersion: 0 }).success,
    ).toBe(false);
  });
});

describe("foodMealVersionParamsSchema", () => {
  it("reads the version number from text", () => {
    expect(foodMealVersionParamsSchema.parse({ id: ingredientId, v: "2" }).v).toBe(2);
  });

  it.each(["0", "1.5", "abc"])("refuses the version %s", (v) => {
    expect(foodMealVersionParamsSchema.safeParse({ id: ingredientId, v }).success).toBe(false);
  });
});

describe("foodMealSearchQuerySchema", () => {
  it("defaults to a page of 25 without archived meals", () => {
    expect(foodMealSearchQuerySchema.parse({})).toEqual({ includeArchived: false, limit: 25 });
  });

  it("reads one or more meal types, repeated or comma separated", () => {
    expect(foodMealSearchQuerySchema.parse({ type: "pasta" }).type).toEqual(["pasta"]);
    expect(foodMealSearchQuerySchema.parse({ type: ["pasta", "soups"] }).type).toEqual([
      "pasta",
      "soups",
    ]);
    expect(foodMealSearchQuerySchema.parse({ type: "pasta, soups" }).type).toEqual([
      "pasta",
      "soups",
    ]);
  });

  it("refuses a meal type filter that is not a code or has more than ten codes", () => {
    expect(foodMealSearchQuerySchema.safeParse({ type: "Pasta Bake" }).success).toBe(false);
    expect(
      foodMealSearchQuerySchema.safeParse({
        type: Array.from({ length: 11 }, (_value, index) => `type_${index}`),
      }).success,
    ).toBe(false);
  });

  it.each([{ limit: "0" }, { limit: "101" }, { includeArchived: "yes" }, { q: " " }])(
    "refuses %j",
    (query) => {
      expect(foodMealSearchQuerySchema.safeParse(query).success).toBe(false);
    },
  );
});
