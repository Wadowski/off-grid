// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  createFoodMealRequestSchema,
  foodMealSearchQuerySchema,
  foodMealVersionSchema,
  foodMealVersionParamsSchema,
  publishFoodMealVersionRequestSchema,
} from "./food-meal-schemas.js";

const ingredientId = "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11";

const fileId = "7c2e5a90-52c4-4f0e-8a3b-1d9e4b7f2a02";

const validCreate = {
  title: "Porridge",
  servings: 2,
  ingredients: [{ ingredientId, quantity: 50 }],
};

const withSteps = (steps: object[]) => ({ ...validCreate, steps });

describe("createFoodMealRequestSchema", () => {
  it("accepts a title, servings and one ingredient, and defaults optional to false", () => {
    expect(createFoodMealRequestSchema.parse(validCreate)).toEqual({
      ...validCreate,
      ingredients: [{ ingredientId, quantity: 50, optional: false }],
      steps: [],
      images: [],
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
      steps: [
        { instruction: "Stir", durationMinutes: 5 },
        {
          instruction: "Prepare the marinade",
          prepLeadTimeMinutes: 720,
          prepLabel: "Marinate salmon",
        },
      ],
      images: [{ fileId, caption: "Finished bowl" }, { fileId }],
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
    ["an empty instruction", withSteps([{ instruction: "  " }])],
    ["an instruction over 2000 characters", withSteps([{ instruction: "x".repeat(2001) }])],
    ["a negative duration", withSteps([{ instruction: "Stir", durationMinutes: -1 }])],
    [
      "a zero lead time",
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 0, prepLabel: "Soak" }]),
    ],
    [
      "a negative lead time",
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: -5, prepLabel: "Soak" }]),
    ],
    [
      "a fractional lead time",
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 1.5, prepLabel: "Soak" }]),
    ],
    [
      "a lead time over 14 days",
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 20_161, prepLabel: "Soak" }]),
    ],
    ["a lead time without a label", withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 60 }])],
    ["a label without a lead time", withSteps([{ instruction: "Soak", prepLabel: "Soak" }])],
    [
      "an empty label",
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 60, prepLabel: " " }]),
    ],
    ["a step with an extra field", withSteps([{ instruction: "Stir", position: 1 }])],
    [
      "more than 100 steps",
      withSteps(Array.from({ length: 101 }, () => ({ instruction: "Stir" }))),
    ],
    ["an image that is not a uuid", { ...validCreate, images: [{ fileId: "file" }] }],
    ["an empty caption", { ...validCreate, images: [{ fileId, caption: " " }] }],
    [
      "more than 20 images",
      { ...validCreate, images: Array.from({ length: 21 }, () => ({ fileId })) },
    ],
  ])("refuses %s", (_label, body) => {
    expect(createFoodMealRequestSchema.safeParse(body).success).toBe(false);
  });

  it("names the label when a step has a lead time but no label", () => {
    const result = createFoodMealRequestSchema.safeParse(
      withSteps([{ instruction: "Soak", prepLeadTimeMinutes: 60 }]),
    );

    expect(result.error?.issues[0]?.path).toEqual(["steps", 0, "prepLabel"]);
  });

  it("accepts 100 steps and 20 images", () => {
    const body = {
      ...validCreate,
      steps: Array.from({ length: 100 }, () => ({ instruction: "Stir" })),
      images: Array.from({ length: 20 }, () => ({ fileId })),
    };

    expect(createFoodMealRequestSchema.safeParse(body).success).toBe(true);
  });
});

describe("foodMealVersionSchema", () => {
  const version = {
    mealId: fileId,
    versionNumber: 1,
    title: "Porridge",
    description: null,
    servings: 2,
    prepMinutes: null,
    cookMinutes: null,
    difficulty: null,
    coverFileId: null,
    ingredients: [],
    steps: [
      { instruction: "Stir", durationMinutes: null, prepLeadTimeMinutes: null, prepLabel: null },
    ],
    images: [{ fileId, caption: null }],
    translations: {},
    createdAt: "2026-12-20T10:00:00.000Z",
  };

  it("accepts null for the absent step and image fields", () => {
    expect(foodMealVersionSchema.safeParse(version).success).toBe(true);
  });

  it.each(["steps", "images"])("needs the %s", (field) => {
    expect(foodMealVersionSchema.safeParse({ ...version, [field]: undefined }).success).toBe(false);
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

  it("reads diet, allergen and prep time filters", () => {
    expect(
      foodMealSearchQuerySchema.parse({
        diet: "vegan,vegetarian",
        excludeAllergen: ["gluten", "milk"],
        maxPrepMinutes: "30",
      }),
    ).toMatchObject({
      diet: ["vegan", "vegetarian"],
      excludeAllergen: ["gluten", "milk"],
      maxPrepMinutes: 30,
    });
  });

  it.each([
    { limit: "0" },
    { limit: "101" },
    { includeArchived: "yes" },
    { q: " " },
    { diet: "Vegan Diet" },
    { excludeAllergen: Array.from({ length: 21 }, (_value, index) => `code_${index}`) },
    { maxPrepMinutes: "-1" },
    { maxPrepMinutes: "1.5" },
    { maxPrepMinutes: "10081" },
  ])("refuses %j", (query) => {
    expect(foodMealSearchQuerySchema.safeParse(query).success).toBe(false);
  });
});
