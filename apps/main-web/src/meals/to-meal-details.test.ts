// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealDetails } from "./to-meal-details.js";
import { toMealDetailStep } from "./to-meal-detail-step.js";
import type { FoodIngredient } from "../food/types.js";
import type { FoodMealVersion } from "./types.js";

const plainStep = {
  instruction: "Cook the oats",
  durationMinutes: null,
  prepLeadTimeMinutes: null,
  prepLabel: null,
};

describe("toMealDetailStep", () => {
  it("keeps a step without prep as only its instruction", () => {
    expect(toMealDetailStep(plainStep)).toEqual({ instruction: "Cook the oats" });
  });

  it("turns a lead time in minutes into hours for the prep callout", () => {
    const step = toMealDetailStep({
      ...plainStep,
      prepLeadTimeMinutes: 120,
      prepLabel: "Marinate",
    });

    expect(step).toEqual({
      instruction: "Cook the oats",
      prep: { leadTimeHours: 2, prepLabel: "Marinate" },
    });
  });
});

const oatsId = "7f1c2d3e-0000-4000-8000-000000000001";
const oilId = "7f1c2d3e-0000-4000-8000-000000000002";

const ingredient = (id: string, name: string, unit: string) =>
  [id, { id, name, unit } as unknown as FoodIngredient] as const;

const version = (quantity: number, ingredientId: string) =>
  ({
    title: "Porridge",
    description: null,
    servings: 4,
    ingredients: [{ ingredientId, quantity, note: null, optional: false }],
    steps: [],
  }) as unknown as FoodMealVersion;

const ingredientsById = new Map([
  ingredient(oatsId, "Oats", "g"),
  ingredient(oilId, "Olive oil", "ml"),
]);

describe("toMealDetails", () => {
  it("names each ingredient and labels its unit and the servings", () => {
    const details = toMealDetails(version(80, oatsId), ingredientsById);

    expect(details.servings).toBe(4);
    expect(details.ingredients).toEqual([
      { ingredientId: oatsId, name: "Oats", displayQuantity: 80, displayUnitLabel: "g" },
    ]);
  });

  it("rounds a converted quantity to two decimals", () => {
    const details = toMealDetails(version(29.5735, oilId), ingredientsById);

    expect(details.ingredients[0]).toMatchObject({
      displayQuantity: 29.57,
      displayUnitLabel: "ml",
    });
  });

  it("keeps a tiny quantity that would round to nothing", () => {
    const details = toMealDetails(version(0.0012, oatsId), ingredientsById);

    expect(details.ingredients[0]?.displayQuantity).toBe(0.0012);
  });
});
