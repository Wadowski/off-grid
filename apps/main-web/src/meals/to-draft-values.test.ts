// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { EMPTY_MEAL_DRAFT } from "./constants.js";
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
});
