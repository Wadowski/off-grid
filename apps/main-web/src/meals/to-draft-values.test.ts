// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { EMPTY_MEAL_DRAFT } from "./constants.js";
import { toCreateMealRequest } from "./to-create-meal-request.js";
import { toDraftValues } from "./to-draft-values.js";

describe("toDraftValues", () => {
  it("turns the typed text into numbers and leaves out empty steps", () => {
    const values = toDraftValues({
      ...EMPTY_MEAL_DRAFT,
      ingredients: [
        {
          ingredientId: "oil",
          quantity: "2",
          unitCode: "tbsp",
          storedUnit: "ml",
          optional: false,
        },
      ],
      steps: [{ instruction: "  " }, { instruction: "Mix" }],
    });

    expect(values.servings).toBe(2);
    expect(values.ingredients[0]).toMatchObject({ displayQuantity: 2, displayUnitCode: "tbsp" });
    expect(values.steps).toEqual([{ instruction: "Mix" }]);
  });

  it.each([
    [0.005, "g", "0.01"],
    [29.5735, "ml", "29.57"],
  ] as const)("keeps the stored %s %s of a line nobody edited", (stored, unit, shown) => {
    const line = {
      ingredientId: "oil",
      quantity: shown,
      unitCode: unit,
      storedUnit: unit,
      optional: false,
      loaded: { quantity: shown, unitCode: unit, storedQuantity: stored },
    };

    const request = toCreateMealRequest(
      toDraftValues({ ...EMPTY_MEAL_DRAFT, title: "Renamed", ingredients: [line] }),
    );

    expect(request.ingredients[0]?.quantity).toBe(stored);
  });

  it("converts the typed number of a line that was edited", () => {
    const [line] = toDraftValues({
      ...EMPTY_MEAL_DRAFT,
      ingredients: [
        {
          ingredientId: "oil",
          quantity: "30",
          unitCode: "ml",
          storedUnit: "ml",
          optional: false,
          loaded: { quantity: "29.57", unitCode: "ml", storedQuantity: 29.5735 },
        },
      ],
    }).ingredients;

    expect(line).not.toHaveProperty("storedQuantity");
  });
});
