// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCreateMealRequest } from "./to-create-meal-request.js";

const ingredientId = "7f1c2d3e-0000-4000-8000-000000000001";

const baseValues = {
  title: "  Porridge  ",
  description: "",
  servings: 2,
  ingredients: [{ ingredientId, displayQuantity: 1.5, displayUnitCode: "kg", optional: false }],
  steps: [{ instruction: "Cook the oats" }],
} as const;

describe("toCreateMealRequest", () => {
  it("trims the title and sends the stored ingredient quantity", () => {
    const request = toCreateMealRequest(baseValues);

    expect(request.title).toBe("Porridge");
    expect(request.ingredients).toEqual([{ ingredientId, quantity: 1500, optional: false }]);
    expect(request.images).toEqual([]);
  });

  it("keeps the cover, and sends none when there is no cover", () => {
    const coverFileId = "7f1c2d3e-0000-4000-8000-000000000002";

    expect(toCreateMealRequest({ ...baseValues, coverFileId }).coverFileId).toBe(coverFileId);
    expect(toCreateMealRequest(baseValues)).not.toHaveProperty("coverFileId");
  });

  it("leaves out an empty description", () => {
    expect(toCreateMealRequest(baseValues)).not.toHaveProperty("description");
  });

  it("keeps a non-empty description", () => {
    expect(toCreateMealRequest({ ...baseValues, description: "Warm" }).description).toBe("Warm");
  });

  it("sends a prep step with its lead time in minutes and its label", () => {
    const request = toCreateMealRequest({
      ...baseValues,
      steps: [{ instruction: "Marinate", prep: { leadTimeHours: 2, prepLabel: "Marinate" } }],
    });

    expect(request.steps).toEqual([
      { instruction: "Marinate", prepLeadTimeMinutes: 120, prepLabel: "Marinate" },
    ]);
  });
});
