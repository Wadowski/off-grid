// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FoodIngredient } from "../food/types.js";
import { toEditorValues } from "./to-editor-values.js";

const oatsId = "7f1c2d3e-0000-4000-8000-000000000001";

const ingredientsById = new Map([
  [oatsId, { id: oatsId, name: "Oats", unit: "g" } as unknown as FoodIngredient],
]);

const version = {
  title: "Porridge",
  description: null,
  servings: 2,
  ingredients: [{ ingredientId: oatsId, quantity: 80, optional: false }],
  steps: [
    { instruction: "Cook the oats", prepLeadTimeMinutes: null, prepLabel: null },
    { instruction: "Marinate", prepLeadTimeMinutes: 120, prepLabel: "Soak" },
  ],
  coverFileId: null,
};

describe("toEditorValues", () => {
  it("copies the title, servings and an empty description", () => {
    const values = toEditorValues(version, ingredientsById);

    expect(values).toMatchObject({ title: "Porridge", description: "", servings: 2 });
  });

  it("carries the cover so that saving keeps it", () => {
    const coverFileId = "7f1c2d3e-0000-4000-8000-000000000002";

    const values = toEditorValues({ ...version, coverFileId }, ingredientsById);

    expect(values.coverFileId).toBe(coverFileId);
    expect(toEditorValues(version, ingredientsById)).not.toHaveProperty("coverFileId");
  });

  it("shows each ingredient line in its stored unit", () => {
    const values = toEditorValues(version, ingredientsById);

    expect(values.ingredients).toEqual([
      {
        ingredientId: oatsId,
        displayQuantity: 80,
        displayUnitCode: "g",
        optional: false,
        storedQuantity: 80,
      },
    ]);
  });

  it("rounds a converted quantity so it can be read and saved again", () => {
    const converted = {
      ...version,
      ingredients: [{ ...version.ingredients[0]!, quantity: 29.5735 }],
    };

    expect(toEditorValues(converted, ingredientsById).ingredients[0]?.displayQuantity).toBe(29.57);
  });

  it("turns a stored lead time back into hours for the prep fields", () => {
    const values = toEditorValues(version, ingredientsById);

    expect(values.steps).toEqual([
      { instruction: "Cook the oats" },
      { instruction: "Marinate", prep: { leadTimeHours: 2, prepLabel: "Soak" } },
    ]);
  });
});
